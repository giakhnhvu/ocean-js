import { set_exp_entry } from '../repository.js'

export async function exp_mc(message) {
  set_exp_entry(message.author.id, 'chat', message.member)
}
