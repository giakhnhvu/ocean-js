import { logger } from '#shared/logger'
import { get_all_exp_entry, set_exp_entry } from './repository.js'
import { postgres_pool } from '#database/postgres'
import { client } from '../../discord/client.js'

let chat_min = 15
let chat_max = 45
let voice_min = 20
let voice_max = 20

let stop_flush = false
let flush_interval = 20_000

export function set_flush_interval(interval) {
  flush_interval = interval
}

export function set_exp_range(category, min, max) {
  min = Math.round(min)
  max = Math.round(max)

  if (min > max) max = min

  switch (category) {
    case 'chat':
      chat_min = min
      chat_max = max
      break
    case 'voice':
      voice_min = min
      voice_max = max
      break
  }
}

function calculate_exp(category) {
  let min, max
  switch (category) {
    case 'chat':
      min = chat_min
      max = chat_max
      break
    case 'voice':
      min = voice_min
      max = voice_max
      break
  }
  return Math.round(Math.random() * (max - min) + min)
}

export async function flush() {
  for (const guild of client.guilds.cache.values())
    for (const voiceState of guild.voiceStates.cache.values())
      if (voiceState.channelId && voiceState.member && !voiceState.member.user.bot)
        set_exp_entry(voiceState.member.id, 'voice', voiceState.member)

  const exp = get_all_exp_entry()
  if (stop_flush || exp.size === 0) {
    setTimeout(async () => await flush(), flush_interval)
    return
  }

  const users = []
  const chats = []
  const voices = []

  for (const [userId, categories] of exp) {
    users.push(userId)
    chats.push(categories.has('chat') ? calculate_exp('chat') : 0)
    voices.push(categories.has('voice') ? calculate_exp('voice') : 0)
  }

  await postgres_pool
    .query(
      `
    INSERT INTO stats (user_id, chat, voice)
    SELECT *
    FROM UNNEST($1::BIGINT[], $2::BIGINT[], $3::BIGINT[])
    ON CONFLICT (user_id)
    DO UPDATE
    SET
        chat  = stats.chat  + EXCLUDED.chat,
        voice = stats.voice + EXCLUDED.voice;
  `,
      [users, chats, voices],
    )
    .catch((error) => logger.error('Failed to save exp to Postgres', { error }))

  const nextFlush = setTimeout(async () => await flush(), flush_interval)
  nextFlush.unref()
}
