import {
  get_all_trigger_voices,
  delete_trigger_voice_entry,
  get_all_temp_voice_entries,
  delete_temp_voice_entry,
} from '../repository.js'
import { ChannelType } from 'discord.js'

export async function temp_voice_gc(guild) {
  const voiceChannels = new Set(
    guild.channels.cache
      .filter((channel) => channel.type === ChannelType.GuildVoice)
      .map((channel) => channel.id),
  )

  const triggerVoices = get_all_trigger_voices()
  if (triggerVoices.size)
    for (const channelId of triggerVoices.keys()) {
      if (voiceChannels.has(channelId)) continue
      delete_trigger_voice_entry(channelId)
    }

  const tempVoices = await get_all_temp_voice_entries()
  if (tempVoices.size)
    for (const channelId of tempVoices.keys()) {
      if (voiceChannels.has(channelId)) continue
      void delete_temp_voice_entry(channelId)
    }
}
