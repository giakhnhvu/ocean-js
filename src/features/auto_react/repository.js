const reactions = new Map()

export function set_react_entry(channelId, reaction) {
  reactions.set(channelId, reaction)
}

export function get_reaction(channelId) {
  return reactions.get(channelId)
}

export function remove_react_entry(channelId) {
  reactions.delete(channelId)
}
