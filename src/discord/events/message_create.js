import { exp_mc } from '#features/experience/events/message_create'
import { parser } from '#commands/parser'
import { auto_react_mc } from '#features/auto_react/events/message_create'
// import { val_mc } from '#features/valentine/events/message_create'

export async function message_create(message) {
  if (!message.inGuild() || message.author.bot || message.webhookId || message.system) return

  await Promise.all([exp_mc(message), parser(message), auto_react_mc(message) /*val_mc(message)*/])
}
