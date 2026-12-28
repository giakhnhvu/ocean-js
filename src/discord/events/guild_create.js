import { exp_gc } from '#features/experience/events/guild_create'
import { temp_voice_gc } from '#features/tempVoice/events/guild_create'

export async function guild_create(guild) {
  await Promise.all([exp_gc(guild), temp_voice_gc(guild)])
}
