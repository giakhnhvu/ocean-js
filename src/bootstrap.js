import { loadJSON } from '#shared/json'
import { add_prefix } from '#commands/parser'
import { add_trigger_voice_entry } from '#features/tempVoice/repository'
import { flush } from '#features/experience/flush'
import { client } from './discord/client.js'

for (const prefixes of Object.values(await loadJSON('./config/prefix.json')))
  for (const prefix of prefixes) add_prefix(prefix)

for (const [channelId, parentId] of Object.entries(await loadJSON('./config/temp_voice.json')))
  add_trigger_voice_entry(channelId, parentId)

void flush()

await client.login(process.env.TOKEN)
