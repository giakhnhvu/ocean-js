import { logger } from '#shared/logger'
import { createRedisClient, redis_client } from '#database/redis'
import { postgres_pool } from '#database/postgres'

const exp = new Map()
const excludedRoleId = '1587453453473415220'

export function set_exp_entry(userId, category, member) {
  if (member?.roles.cache.has(excludedRoleId)) return

  if (!exp.has(userId)) exp.set(userId, new Set())

  exp.get(userId).add(category)
}

export function get_all_exp_entry() {
  const snapshot = new Map(exp)
  exp.clear()
  return new Map(snapshot)
}

export async function get_leaderboard(category) {
  const cache = await redis_client.hGetAll(category).catch((error) => {
    logger.error('Failed to get leaderboard from Redis:', { error })
    return {}
  })

  if (Object.keys(cache).length) return cache

  const storage = await postgres_pool
    .query(
      `
      SELECT user_id, ${category} as xp
      FROM stats
      ORDER BY ${category} DESC, user_id
      LIMIT 10
    `,
    )
    .then((result) =>
      Object.fromEntries(result.rows.map(({ user_id, xp }) => [user_id, String(xp)])),
    )
    .catch((error) => {
      logger.error('Failed to get leaderboard from Postgres:', { error })
      return {}
    })

  if (!Object.keys(storage).length) return null

  void redis_client
    .hSet(category, storage)
    .then(() => redis_client.expire(category, 300))
    .catch((error) => logger.error('Failed to save leaderboard to Redis:', { error }))

  return storage
}

export async function get_exp(userId) {
  const key = `exp:${userId}`
  const cache = await redis_client.hGetAll(key).catch((error) => {
    logger.error('Failed to get experience from Redis:', { error })
    return {}
  })

  if (Object.keys(cache).length) return cache

  const storage = await postgres_pool
    .query(
      `
    SELECT chat, voice
    FROM stats
    WHERE user_id = $1
  `,
      [userId],
    )
    .then((result) => result.rows[0] ?? { chat: 0, voice: 0 })

  void redis_client
    .hSet(key, storage)
    .then(() => redis_client.expire(key, 300))
    .catch((error) => logger.error('Failed to cache experience in Redis:', { error }))

  return storage
}
