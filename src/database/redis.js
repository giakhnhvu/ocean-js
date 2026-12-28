import { logger } from '#shared/logger.js'
import { createClient } from 'redis'

export function createRedisClient(database) {
  const redisClient = createClient({
    url: process.env.REDIS_URL + String(database),
  })

  redisClient.on('ready', () => logger.info(`Redis client ${database} ready.`))

  redisClient.on('error', (error) => logger.error(`Redis client ${database} error:`, { error }))

  return redisClient
}

export const redis_client = createClient({
  url: process.env.REDIS_URL,
})

redis_client.on('ready', () => logger.info('Redis client ready.'))

redis_client.on('error', (error) => logger.error('Redis client error:', { error }))
