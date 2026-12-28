import { logger } from '#shared/logger'
import { get_leaderboard } from '../repository.js'
import { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } from 'discord.js'

export async function top(message) {
  let last_selected = 'chat'

  const getEmbed = async (category) => {
    const leaderboard = await get_leaderboard(category)

    const embed = new EmbedBuilder()
      .setColor(0x6495ed)
      .setTitle(category === 'chat' ? 'Chat Leaderboard' : 'Voice Leaderboard')

    if (!leaderboard || !Object.keys(leaderboard).length)
      return embed.setDescription('No leaderboard data available.')

    const entries = Object.entries(leaderboard).sort(([, a], [, b]) => Number(b) - Number(a))

    const rankIcons = [
      '<a:och_cupvang:1586338825745997905>',
      '<a:och_cupbac:1586338892670439515>',
      '<a:och_cupdong:1586338961477865522>',
      ':whale:',
      ':dolphin:',
      ':shark:',
      ':octopus:',
      ':tropical_fish:',
      ':shell:',
      ':bubbles:',
    ]

    const ranking = entries
      .slice(0, 10)
      .map(
        ([userId, xp], index) =>
          `${rankIcons[index]} \`${String(index + 1).padStart(2, '0')}\` <@${userId}> ─ ${Number(xp).toLocaleString()} XP`,
      )
    ranking.splice(3, 0, '﹒⊹﹒⊹﹒⊹﹒⊹﹒⊹﹒⊹﹒')

    return embed
      .setTitle(`:ocean: BẢNG XẾP HẠNG ${category.toUpperCase()} :ocean:`)
      .setDescription(['˚ ⋆ Những cư dân sôi nổi nhất đại dương ⋆ ˚', ...ranking].join('\n'))
      .setFooter({ text: '𝐎𝐜𝐞𝐚𝐧 𝐇𝐞𝐚𝐫𝐭 ˚⋆𖦹ᡣ˚ • Tương tác nhiều hơn để leo hạng nha' })
  }

  const getButtons = () =>
    new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId('chat')
        .setLabel(String.fromCodePoint(128172))
        .setStyle(last_selected === 'chat' ? ButtonStyle.Primary : ButtonStyle.Secondary),
      new ButtonBuilder()
        .setCustomId('voice')
        .setLabel(String.fromCodePoint(128266))
        .setStyle(last_selected === 'voice' ? ButtonStyle.Primary : ButtonStyle.Secondary),
    )

  const reply = await message
    .reply({
      embeds: [await getEmbed(last_selected)],
      components: [getButtons()],
    })
    .catch((error) => logger.error('Failed to send leaderboard:', { error }))

  if (!reply) return

  const collector = reply.createMessageComponentCollector({ time: 60_000 })

  collector.on('collect', async (interaction) => {
    if (interaction.user.id !== message.author.id)
      return interaction
        .reply({
          content: 'This leaderboard viewer is not yours.',
          ephemeral: true,
        })
        .catch((error) => logger.error('Failed to acknowledge leaderboard interaction:', { error }))

    last_selected = interaction.customId

    await interaction
      .deferUpdate()
      .catch((error) => logger.error('Failed to acknowledge leaderboard interaction:', { error }))

    if (interaction.deferred)
      await reply
        .edit({
          embeds: [await getEmbed(last_selected)],
          components: [getButtons()],
        })
        .catch((error) => logger.error('Failed to update leaderboard:', { error }))
  })
}
