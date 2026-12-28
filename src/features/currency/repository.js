import { logger } from '#shared/logger.js'
import { redis_client } from '#database/redis.js'
import { postgres_pool } from '#database/postgres.js'

export async function set_currency(user_id, amount) {
  await Promise.all([
    redis_client
      .set(`currency:${user_id}`, amount, { EX: 604_800 })
      .catch((error) => logger.error('Failed to update user currency in Redis:', { error })),
    postgres_pool
      .query(
        `
      INSERT INTO currency ( user_id, amount )
      VALUES               ( $1, $2 )
      ON CONFLICT          ( user_id )
          DO UPDATE SET    amount = $2
    `,
        [user_id, amount],
      )
      .catch((error) => logger.error('Failed to update user currency in PostgreSQL:', { error })),
  ])
}

export async function get_currency(user_id) {
  const cache = await redis_client.get(`currency:${user_id}`).catch((error) => {
    logger.error('Failed to get user currency from Redis:', { error })
    return null
  })

  if (cache !== null) return cache

  const storage = await postgres_pool
    .query(
      `
    SELECT amount
    FROM currency
    WHERE user_id = $1
  `,
      [user_id],
    )
    .then((res) => (res.rows[0] ? Number(res.rows[0].amount) : null))
    .catch((error) => {
      logger.error('Failed to get user currency from PostgreSQL:', { error })
      return null
    })

  if (storage !== null)
    void redis_client
      .set(user_id, storage, { EX: 604_800 })
      .catch((error) => logger.error('Failed to update user currency in Redis:', { error }))

  return storage
}
