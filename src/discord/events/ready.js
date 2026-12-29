import { logger } from '#shared/logger'
// import { val_voice_ready } from '#features/valentine/events/voice_state_update'

export function ready(client) {
  logger.info(`Logged in as ${client.user.username}#${client.user.discriminator}`)
  /*val_voice_ready(client)*/
}
