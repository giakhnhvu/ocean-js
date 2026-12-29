import { exp_mc } from '#features/experience/events/message_create'
import { parser } from '#commands/parser'
// import { val_mc } from '#features/valentine/events/message_create'

export async function message_create(message) {
  if (!message.inGuild() || message.author.bot || message.webhookId || message.system) return

  await Promise.all([exp_mc(message), parser(message), /*val_mc(message)*/])
}
