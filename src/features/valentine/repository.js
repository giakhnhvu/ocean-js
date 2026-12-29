import { logger } from '#shared/logger'
import { redis_client } from '#database/redis'
import { postgres_pool } from '#database/postgres'

const ITEMS = new Set(['choco', 'cacao', 'milk', 'vanilla', 'butter', 'sugar'])

export async function set_inventory(user_id, item_id, amount) {
  if (!ITEMS.has(item_id) || !Number.isSafeInteger(amount))
    throw new TypeError('Invalid Valentine inventory update')

  const totalAmount = await postgres_pool
    .query(
      `
      INSERT INTO valentine (user_id, ${item_id})
      VALUES                ($1, GREATEST($2, 0))
      ON CONFLICT           (user_id)
          DO UPDATE SET     ${item_id} = GREATEST(valentine.${item_id} + $2, 0)
      RETURNING ${item_id};
  `,
      [user_id, amount],
    )
    .then((result) => result.rows[0][item_id])
    .catch((error) => {
      logger.error('Failed to save inventory to PostgreSQL:', { error })
      throw error
    })

  try {
    await redis_client
      .hSet(`val:${user_id}`, item_id, totalAmount)
      .catch((error) => logger.error('Failed to save inventory to Redis:', { error }))
  } catch (error) {
    logger.error('Failed to save inventory to Redis:', { error })
  }
  return totalAmount
}

export async function get_inventory(userId) {
  const cache = await redis_client
    .hGetAll(`val:${userId}`)
    .catch((error) => logger.error('Failed to get inventory from Redis:', { error }))

  if (cache && Object.keys(cache).length) return cache

  const storage = await postgres_pool
    .query(
      `
      SELECT *
      FROM valentine
      WHERE user_id = $1
  `,
      [userId],
    )
    .then((result) => result.rows[0])
    .catch((error) => logger.error('Failed to get inventory from PostgreSQL:', { error }))

  if (!storage) return null

  void redis_client
    .multi()
    .hSet(`val:${userId}`, storage)
    .expire(`val:${userId}`, 900)
    .exec()
    .catch((error) => logger.error('Failed to save inventory to Redis:', { error }))

  return storage
}

export async function get_inventory_item(userId, itemId) {
  if (!ITEMS.has(itemId)) throw new TypeError('Invalid Valentine inventory item')
  const inventory = await get_inventory(userId)
  return inventory?.[itemId] ?? 0
}

export async function cook_choco(user_id) {
  const result = await postgres_pool.query(
    `
      UPDATE valentine
      SET cacao = cacao - 1,
          milk = milk - 1,
          vanilla = vanilla - 1,
          butter = butter - 1,
          sugar = sugar - 1,
          choco = choco + 1
      WHERE user_id = $1
        AND cacao >= 1
        AND milk >= 1
        AND vanilla >= 1
        AND butter >= 1
        AND sugar >= 1
      RETURNING cacao, milk, vanilla, butter, sugar, choco
    `,
    [user_id],
  )

  if (!result.rows[0]) return false
  await redis_client.hSet(`val:${user_id}`, result.rows[0]).catch((error) => {
    logger.error('Failed to save inventory to Redis:', { error })
  })
  return true
}
