import { logger } from '#shared/logger'

export function ready(data) {
  logger.info(`Logged in as ${data.user.username}#${data.user.discriminator}`)
}
