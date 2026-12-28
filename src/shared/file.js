import { logger } from './logger.js'
import { readFile, writeFile } from 'node:fs/promises'

export async function load(path) {
  return await readFile(path, { encoding: 'utf8' })
    .then((data) => {
      logger.debug(`Loaded file: ${path}`)
      return data
    })
    .catch((error) => {
      logger.error(`Failed to load file: ${path}`, { error })
      return ''
    })
}

export async function write(path, content) {
  await writeFile(path, content, { encoding: 'utf-8' })
    .then(() => logger.debug(`Saved file: ${path}`))
    .catch((error) => logger.error(`Error saving file: ${path}:`, { error }))
}
