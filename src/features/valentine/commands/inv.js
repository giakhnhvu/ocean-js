import { get_inventory } from '../repository.js'
import { EmbedBuilder } from 'discord.js'

const ITEMS = {
  choco: '🍫',
  cacao: '🍵',
  milk: '🥛',
  vanilla: '🍦',
  butter: '🧈',
  sugar: '🍬',
}

export async function inv(message) {
  const inventory = await get_inventory(message.author.id)
  const embed = new EmbedBuilder()
    .setTitle('Kho đồ của bạn')
    .setDescription(
      Object.entries(ITEMS)
        .filter(([item]) => item !== 'choco')
        .map(([item, emoji]) => `${emoji} ${item}: ${inventory?.[item] ?? 0}`)
        .join('\n'),
    )
    .addFields({
      name: 'Chocolate hiện có',
      value: `${ITEMS.choco} Chocolate: ${inventory?.choco ?? 0}`,
      inline: false,
    })
    .setColor('#df3dff')
    .setFooter({
      text: 'Chăm chỉ chat và thu thập cacao để chế tạo chocolate nhé',
    })
    .setTimestamp()

  await message.reply({ embeds: [embed] })
}
