import { exp_vsu } from '#features/experience/events/voice_state_update'
import { temp_voice_vsu } from '#features/tempVoice/events/voice_state_update'

export async function voice_state_update(oldState, newState) {
  await Promise.all([exp_vsu(newState), temp_voice_vsu(oldState, newState)])
}
