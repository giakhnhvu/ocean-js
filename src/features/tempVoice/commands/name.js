import { logger } from '#shared/logger'
import { check_temp_voice_ownership } from '../repository.js'
import { set_voice_pref } from '../repository.js'
import { EmbedBuilder } from 'discord.js'

export async function name(message, prefix, args) {
  const tempVoice = await check_temp_voice_ownership(message)
  if (!tempVoice) return

  const newName = args.join(' ')
  if (newName.length < 1 || newName.length > 100) {
    await message
      .reply({
        embeds: [
          new EmbedBuilder()
            .setDescription(
              [
                `> **Cách dùng:** \`${prefix} {n/name} {tên phòng}\``,
                '- Ví dụ:',
                `> \`${prefix} n Phòng học 101\``,
                `> \`${prefix} name Phòng học 101\``,
                '> Tên phòng sẽ được đổi thành **Phòng học 101**.',
                '- Lưu ý:',
                '> Tên phòng chỉ được phép chứa tối đa __100 ký tự__.',
                '> Tên phòng chỉ được phép đổi tối đa __2 lần mỗi 10 phút__.',
              ].join('\n'),
            )
            .setColor(0xffff5c),
        ],
      })
      .catch((error) => logger.error('Failed to send message', { error }))
    return
  }

  try {
    await tempVoice.setName(newName)
  } catch (error) {
    logger.error('Failed to set channel name', { error })
    return
  }

  void Promise.all([
    set_voice_pref(message.author.id, newName),
    message
      .reply({
        embeds: [
          new EmbedBuilder()
            .setDescription(`> Đã đổi tên phòng thành: **${newName}**.`)
            .setColor(0x5cff5c),
        ],
      })
      .catch((error) => logger.error('Failed to send message', { error })),
  ])
}
