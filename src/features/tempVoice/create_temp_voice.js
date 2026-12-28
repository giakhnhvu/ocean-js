import { logger } from '#shared/logger'
import {
  get_trigger_voice_entry,
  get_voice_pref,
  set_temp_voice,
  delete_temp_voice_entry,
} from './repository.js'
import { ChannelType, PermissionFlagsBits } from 'discord-api-types/v10'

export async function create_temp_voice(voiceState) {
  const triggerVoiceEntry = get_trigger_voice_entry(voiceState.channel?.id)
  if (!triggerVoiceEntry) return

  const voicePref = await get_voice_pref(voiceState.member.id)

  let channel
  try {
    channel = await voiceState.guild.channels.create({
      name: voicePref || voiceState.member.displayName,
      type: ChannelType.GuildVoice,
      parent: triggerVoiceEntry,
      permissionOverwrites: [
        {
          id: voiceState.member.id,
          allow:
            PermissionFlagsBits.ViewChannel |
            PermissionFlagsBits.Connect |
            PermissionFlagsBits.SendMessages |
            PermissionFlagsBits.SendMessagesInThreads,
        },
      ],
    })
  } catch (error) {
    logger.error('Failed to create temp voice channel', { error })
    return
  }

  void set_temp_voice(channel.id, voiceState.member.id)

  try {
    await voiceState.member.voice.setChannel(channel.id)
    return
  } catch (error) {
    logger.error('Failed to move member to temp voice channel', { error })
  }

  try {
    await channel.delete()
  } catch (error) {
    logger.error('Failed to delete temp voice channel', { error })
    return
  }

  void delete_temp_voice_entry(channel.id)
}
