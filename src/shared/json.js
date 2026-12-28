import { logger } from './logger.js'
import { load, write } from './file.js'

export async function loadJSON(path) {
  return await load(path)
    .then((data) => JSON.parse(data))
    .catch((error) => {
      logger.error(`Failed to load JSON file: ${path}`, { error })
      return {}
    })
}

export async function writeJSON(path, json) {
  await write(path, JSON.stringify(json, null, 2)).catch((error) =>
    logger.error(`Failed to save JSON file: ${path}`, { error }),
  )
}
