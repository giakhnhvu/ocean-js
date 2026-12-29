import { randomInt } from 'node:crypto'
import { set_inventory } from '../repository.js'

const ITEM_EMOJIS = {
  sugar: '🍬',
  vanilla: '🍦',
  butter: '🧈',
  milk: '🥛',
}

export async function val_mc(message) {
  if (randomInt(10_000) >= 1_500) return

  const roll = randomInt(10_000)
  const itemId = roll < 2000 ? 'sugar' : roll < 4500 ? 'vanilla' : roll < 7000 ? 'butter' : 'milk'

  await set_inventory(message.author.id, itemId, 1)
  await message.react(ITEM_EMOJIS[itemId])
}
