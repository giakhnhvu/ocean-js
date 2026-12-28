import { logger } from '#shared/logger.js'
import { ActionRowBuilder, ButtonBuilder, ButtonStyle, EmbedBuilder } from 'discord.js'

const image_options = { extension: 'png', size: 4096 }

export async function avatar(message, args) {
  const target_id = args[0]?.replace(/[<@!>]/g, '')

  let member = target_id ? message.guild.members.cache.get(target_id) : message.member

  if (target_id && message.guild && !member)
    member = await message.guild.members.fetch(target_id).catch((error) => {
      logger.error('Failed to fetch member:', { error })
      return null
    })

  let user =
    (member?.user ?? !target_id)
      ? message.author
      : await message.client.users.fetch(target_id).catch((error) => {
          logger.error('Failed to fetch user:', { error })
          return null
        })

  if (!user) return

  let profile_type = 'global'
  let asset_type = 'avatar'

  const getImage = () => {
    if (profile_type === 'server' && member)
      return asset_type === 'banner'
        ? (member.bannerURL(image_options) ?? user.bannerURL(image_options))
        : (member.avatarURL(image_options) ?? user.avatarURL(image_options))

    return asset_type === 'banner' ? user.bannerURL(image_options) : user.avatarURL(image_options)
  }

  const getEmbed = () => {
    const embed = new EmbedBuilder().setColor(0x6495ed)

    const image = getImage()
    if (image) embed.setImage(image)

    return embed
  }

  const getButtons = () =>
    new ActionRowBuilder({
      components: [
        new ButtonBuilder()
          .setCustomId('avatar_type')
          .setLabel(profile_type === 'global' ? 'Global' : 'Server')
          .setStyle(ButtonStyle.Secondary),
        new ButtonBuilder()
          .setCustomId('image_type')
          .setLabel(asset_type === 'avatar' ? 'Avatar' : 'Banner')
          .setStyle(ButtonStyle.Secondary),
      ],
    })

  const reply = await message
    .reply({
      embeds: [getEmbed()],
      components: [getButtons()],
      allowedMentions: {
        parse: [],
        repliedUser: true,
      },
    })
    .catch((error) => {
      logger.error('Failed to send message:', { error })
      return null
    })

  if (!reply) return

  const collector = reply.createMessageComponentCollector({ time: 60_000 })

  collector.on('collect', async (interaction) => {
    if (interaction.user.id !== message.author.id)
      return interaction.reply({
        content: 'This avatar viewer is not yours.',
        ephemeral: true,
      })

    if (interaction.customId === 'avatar_type')
      profile_type = profile_type === 'global' ? 'server' : 'global'

    if (interaction.customId === 'image_type') {
      asset_type = asset_type === 'avatar' ? 'banner' : 'avatar'

      if (asset_type === 'banner') {
        if (profile_type === 'server' && member) {
          member = await member.fetch(true).catch((error) => {
            logger.error('Failed to fetch member banner:', { error })
            return member
          })

          user = member.user
        }

        user = await user.fetch(true).catch((error) => {
          logger.error('Failed to fetch user banner:', { error })
          return user
        })
      }
    }

    await interaction
      .update({
        embeds: [getEmbed()],
        components: [getButtons()],
      })
      .catch((error) => logger.error('Failed to avatar viewer:', { error }))
  })
}
