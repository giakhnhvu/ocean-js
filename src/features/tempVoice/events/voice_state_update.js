import { create_temp_voice } from '../create_temp_voice.js'
import { delete_temp_voice } from '../delete_temp_voice.js'

export async function temp_voice_vsu(oldState, newState) {
  if (oldState.member.user.bot) return
  if (newState.channel?.id === oldState.channel?.id) return

  if (newState.channel?.id) await create_temp_voice(newState)

  if (oldState.channel?.id) await delete_temp_voice(oldState)
}
