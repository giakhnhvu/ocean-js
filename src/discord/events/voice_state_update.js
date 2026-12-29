import { temp_voice_vsu } from '#features/tempVoice/events/voice_state_update'
// import { val_vsu } from '#features/valentine/events/voice_state_update'

export async function voice_state_update(oldState, newState) {
  await Promise.all([temp_voice_vsu(oldState, newState), /*val_vsu(oldState, newState)*/])
}
