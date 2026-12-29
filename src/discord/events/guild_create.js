import { temp_voice_gc } from '#features/tempVoice/events/guild_create'

export async function guild_create(guild) {
  await temp_voice_gc(guild)
}
