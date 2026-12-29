import { randomInt } from 'node:crypto'
import { logger } from '#shared/logger'
import { set_inventory } from '../repository.js'

const ITEMS = ['sugar', 'vanilla', 'butter', 'milk']
const ITEM_EMOJIS = { sugar: '🍬', vanilla: '🍦', butter: '🧈', milk: '🥛' }
const timers = new Map()

function start_timer(member) {
  if (member.user.bot || timers.has(member.id)) return

  const timer = setInterval(async () => {
    if (randomInt(10_000) >= 1_000) return

    const itemId = ITEMS[randomInt(ITEMS.length)]
    try {
      await set_inventory(member.id, itemId, 1)
    } catch (error) {
      logger.error('Failed to give Valentine voice item:', { error })
      return
    }

    const channel = member.voice.channel
    if (channel?.isSendable())
      await channel.send(`${member.displayName} đã tìm thấy ${ITEM_EMOJIS[itemId]} ${itemId}!`).catch((error) => {
        logger.error('Failed to notify Valentine voice item:', { error })
      })
  }, 60_000)
  timers.set(member.id, timer)
}

function stop_timer(userId) {
  clearInterval(timers.get(userId))
  timers.delete(userId)
}

export function val_voice_ready(client) {
  for (const guild of client.guilds.cache.values())
    for (const state of guild.voiceStates.cache.values())
      if (state.channelId) start_timer(state.member)
}

export async function val_vsu(oldState, newState) {
  if (newState.member.user.bot || oldState.channelId === newState.channelId) return

  if (newState.channelId) start_timer(newState.member)
  else stop_timer(newState.id)
}
