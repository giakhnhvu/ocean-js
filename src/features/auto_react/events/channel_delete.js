import { remove_react_entry } from '../repository.js'

export async function auto_react_cd(channel) {
  remove_react_entry(channel.id)
}
