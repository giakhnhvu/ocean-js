import { logger } from '#shared/logger'
import { get_reaction } from './repository.js'

export async function react(message) {
  const reaction = get_reaction(message.channel.id)
  if (!reaction) return

  await message.react(reaction).catch((error) => logger.error('Failed to auto react:', { error }))
}
