import { delete_trigger_voice_entry, delete_temp_voice_entry } from '../repository.js'
import { ChannelType } from 'discord.js'

export async function temp_voice_cd(channel) {
  if (channel.type !== ChannelType.GuildVoice) return

  delete_trigger_voice_entry(channel.id)
  await delete_temp_voice_entry(channel.id)
}
