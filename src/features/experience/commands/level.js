import { logger } from '#shared/logger'
import { get_exp } from '../repository.js'
import { EmbedBuilder } from 'discord.js'

export async function level(message) {
  const exp = await get_exp(message.author.id).catch((error) => {
    logger.error('Failed to get user experience:', { error })
    return null
  })

  if (!exp) return

  await message
    .reply({
      embeds: [
        new EmbedBuilder()
          .setColor(0x6495ed)
          .setTitle(`${message.author.username}'s Experience`)
          .addFields(
            { name: 'Chat', value: Number(exp.chat).toLocaleString(), inline: true },
            { name: 'Voice', value: Number(exp.voice).toLocaleString(), inline: true },
          ),
      ],
    })
    .catch((error) => logger.error('Failed to send experience:', { error }))
}
