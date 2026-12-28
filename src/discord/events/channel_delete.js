import { auto_react_cd } from '#features/auto_react/events/channel_delete'
import { temp_voice_cd } from '#features/tempVoice/events/channel_delete'

export async function channel_delete(channel) {
  await Promise.all([auto_react_cd(channel), temp_voice_cd(channel)])
}
