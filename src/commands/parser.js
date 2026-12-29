import { logger } from '#shared/logger'

import { avatar } from './avatar.js'

import { bitrate } from '#features/tempVoice/commands/bitrate'
import { info } from '#features/tempVoice/commands/info'
import { limit } from '#features/tempVoice/commands/limit'
import { name } from '#features/tempVoice/commands/name'
import { permission_overwrite } from '#features/tempVoice/commands/permission_overwrite'

import { top } from '#features/experience/commands/top'
import { level } from '#features/experience/commands/level'
// import { cacao } from '#features/valentine/commands/cacao'
// import { inv } from '#features/valentine/commands/inv'
// import { cook } from '#features/valentine/commands/cook'

const prefixes = new Set()

export function add_prefix(prefix) {
  prefixes.add(prefix?.toLowerCase())
}

export function delete_prefix(prefix) {
  prefixes.delete(prefix)
}

export async function parser(message) {
  if (!prefixes.size) return

  const content = message.content.trim()
  const [prefix, command, ...args] = content.split(/\s+/)

  if (!prefixes.has(prefix)) return
  if (!command) return

  logger.debug(content)
  switch (command.toLowerCase()) {
    case 'av':
    case 'avatar':
      await avatar(message, args)
      break

    case 'b':
    case 'bitrate':
      await bitrate(message, prefix, args)
      break
    case 'i':
    case 'info':
      await info(message)
      break
    case 'lm':
    case 'limit':
      await limit(message, prefix, args)
      break
    case 'n':
    case 'name':
      await name(message, prefix, args)
      break
    case 'a':
    case 'allow':
    case 'ar':
    case 'allowrole':
    case 'd':
    case 'disallow':
    case 'dr':
    case 'disallowrole':
    case 'h':
    case 'hide':
    case 'l':
    case 'lock':
    case 's':
    case 'show':
    case 'u':
    case 'unlock':
      await permission_overwrite(message, prefix, command, args)
      break

    case 't':
    case 'top':
      await top(message)
      break
    case 'level':
      await level(message)
      break

    // case 'cacao':
    //   await cacao(message)
    //   break
    // case 'inv':
    //   await inv(message)
    //   break
    // case 'cook':
    //   await cook(message)
    //   break
  }
}
