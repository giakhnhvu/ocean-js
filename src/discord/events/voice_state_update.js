import { temp_voice_vsu } from '#features/tempVoice/events/voice_state_update'

export async function voice_state_update(oldState, newState) {
  await temp_voice_vsu(oldState, newState)
}
