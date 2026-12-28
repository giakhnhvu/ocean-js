import { set_exp_entry } from '../repository.js'

export async function exp_vsu(voiceState) {
  set_exp_entry(voiceState.member.id, 'voice')
}
