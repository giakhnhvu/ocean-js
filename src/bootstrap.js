import { load } from '#shared/json.js'
import { add_prefix } from '#commands/parser.js'
import { add_trigger_voice_entry } from '#features/tempVoice/repository.js'
import { flush } from '#features/experience/flush.js'
import { client } from './discord/client.js'

for (const prefixes of Object.values(await load('./config/prefix.json')))
  for (const prefix of prefixes) add_prefix(prefix)

for (const [channelId, parentId] of Object.entries(await load('./config/tempVoice.json')))
  add_trigger_voice_entry(channelId, parentId)

void flush()

await client.login(process.env.TOKEN)
