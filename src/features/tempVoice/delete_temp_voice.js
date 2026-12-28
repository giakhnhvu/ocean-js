import { logger } from '#shared/logger'
import { delete_temp_voice_entry, get_temp_voice } from './repository.js'

export async function delete_temp_voice(voiceState) {
  const channelId = voiceState.channel.id

  const tempVoice = await get_temp_voice(channelId)
  if (!tempVoice) return

  const channel = voiceState.guild.channels.cache.get(channelId)
  if (!channel) return delete_temp_voice_entry(channelId)

  if (channel.members.size) return

  void channel.delete().catch((error) => {
    logger.error('Failed to delete temp voice channel:', { error })
  })
}
