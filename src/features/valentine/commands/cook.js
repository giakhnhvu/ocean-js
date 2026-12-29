import { cook_choco } from '../repository.js'

export async function cook(message) {
  if (!(await cook_choco(message.author.id))) {
    await message.reply('Bạn cần ít nhất 1 cacao, sữa, vani, bơ và đường để làm chocolate.')
    return
  }

  await message.reply('Bạn đã dùng 1 cacao, sữa, vani, bơ và đường để làm 1 chocolate.')
}
