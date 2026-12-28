import { set_exp_entry } from '../repository.js'

export async function exp_gc(guild) {
  for (const voiceState of guild.voiceStates) {
    if (voiceState.member.user.bot) continue
    set_exp_entry(voiceState.user_id, 'voice')
  }
}
