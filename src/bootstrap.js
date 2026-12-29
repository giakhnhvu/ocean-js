import { loadJSON } from '#shared/json'
import { add_prefix } from '#commands/parser'
import { add_trigger_voice_entry } from '#features/tempVoice/repository'
import { set_react_entry } from '#features/auto_react/repository'
import { flush } from '#features/experience/flush'
import { redis_client } from '#database/redis'
import { client } from './discord/client.js'

for (const prefixes of Object.values(await loadJSON('./config/prefix.json')))
  for (const prefix of prefixes) add_prefix(prefix)

for (const [channelId, parentId] of Object.entries(await loadJSON('./config/tempVoice.json')))
  add_trigger_voice_entry(channelId, parentId)

for (const [channelId, reaction] of Object.entries(await loadJSON('./config/autoReact.json')))
  set_react_entry(channelId, reaction)

void flush()

await redis_client.connect()
await client.login(process.env.TOKEN)
