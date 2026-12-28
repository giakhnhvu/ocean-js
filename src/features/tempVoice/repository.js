import { logger } from '#shared/logger'
import { redis_client } from '#database/redis'
import { postgres_pool } from '#database/postgres'
import { ChannelType, EmbedBuilder } from 'discord.js'

const trigger_voices = new Map()

export function add_trigger_voice_entry(channel_id, parent_id) {
  trigger_voices.set(channel_id, parent_id)
}

export function get_trigger_voice_entry(channel_id) {
  return trigger_voices.get(channel_id)
}

export function get_all_trigger_voices() {
  return new Map(trigger_voices)
}

export function delete_trigger_voice_entry(channel_id) {
  trigger_voices.delete(channel_id)
}

export async function set_voice_pref(user_id, name) {
  await Promise.all([
    redis_client
      .set(`voice_pref:${user_id}`, name, { EX: 604_800 })
      .catch((error) => logger.error('Failed to save voice preference to Redis:', { error })),
    postgres_pool
      .query(
        `
        INSERT INTO voice_pref  ( user_id, name )
        VALUES                  ( $1, $2 )
        ON CONFLICT             ( user_id )
            DO UPDATE SET name = EXCLUDED.name;
    `,
        [user_id, name],
      )
      .catch((error) => logger.error('Failed to save voice preference to Postgres:', { error })),
  ])
}

export async function get_voice_pref(user_id) {
  const cache = await redis_client.get(`voice_pref:${user_id}`).catch((error) => {
    logger.error('Failed to get voice preference from Redis:', { error })
    return null
  })

  if (cache) return cache

  /** @type {String} */
  const storage = await postgres_pool
    .query(
      `
    SELECT name
    FROM voice_pref
    WHERE user_id = $1;
  `,
      [user_id],
    )
    .then((result) => result.rows[0]?.name ?? null)
    .catch((error) => {
      logger.error('Failed to get voice preference from Postgres:', { error })
      return null
    })

  if (!storage) return null

  void redis_client
    .set(`voice_pref:${user_id}`, storage, { EX: 604_800 })
    .catch((error) => logger.error('Failed to save voice preference to Redis:', { error }))

  return storage
}

export async function set_temp_voice(channel_id, user_id) {
  await redis_client
    .set(`temp_voice:${channel_id}`, user_id)
    .catch((error) => logger.error('Failed to save temp voice to Redis:', { error }))
}

export async function get_temp_voice(channel_id) {
  return await redis_client.get(`temp_voice:${channel_id}`).catch((error) => {
    logger.error('Failed to get temp voice from Redis:', { error })
    return null
  })
}

export async function get_all_temp_voice_entries() {
  const keys = new Set()

  for await (/** @type {string} */ const entry of redis_client.scanIterator({
    MATCH: 'temp_voice:*',
  }))
    keys.add(entry.split(':')[1])

  return new Set(keys)
}

export async function delete_temp_voice_entry(channel_id) {
  await redis_client
    .del(`temp_voice:${channel_id}`)
    .catch((error) => logger.error('Failed to delete temp voice entry from Redis:', { error }))
}

async function isInTempVoice(message) {
  await message
    .reply({
      embeds: [
        new EmbedBuilder()
          .setDescription('> Bạn cần ở trong phòng tự tạo để có thể sử dụng lệnh.')
          .setColor(0xffff5c),
      ],
    })
    .catch((error) => logger.error('Failed to send message:', { error }))
}

async function isTempVoiceOwner(message) {
  await message
    .reply({
      embeds: [
        new EmbedBuilder()
          .setDescription('> Bạn cần là chủ phòng để có thể sử dụng lệnh.')
          .setColor(0xff5c5c),
      ],
    })
    .catch((error) => logger.error('Failed to send message:', { error }))
}

export async function check_temp_voice_ownership(message) {
  const channel =
    message.channel.type === ChannelType.GuildVoice
      ? message.channel
      : message.member?.voice.channel

  if (!channel) {
    await isInTempVoice(message)
    return
  }

  const ownerId = await get_temp_voice(channel.id)
  if (!ownerId) return void isInTempVoice(message)

  if (message.author.id !== ownerId) return void isTempVoiceOwner(message)

  return channel
}
