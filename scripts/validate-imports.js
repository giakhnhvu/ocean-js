import { readdir, readFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const packageJson = JSON.parse(await readFile(join(root, 'package.json'), 'utf8'))
const aliases = packageJson.imports
const expectedAliases = ['#commands/*', '#database/*', '#features/*', '#shared/*']
const errors = []

for (const alias of expectedAliases) {
  if (aliases[alias] !== `./src/${alias.slice(1, -2)}/*.js`) {
    errors.push(`${alias} must map to ./src/${alias.slice(1, -2)}/*.js`)
  }
}

async function filesIn(directory) {
  const entries = await readdir(directory, { withFileTypes: true })
  return (
    await Promise.all(
      entries.map((entry) => {
        const path = join(directory, entry.name)
        return entry.isDirectory() ? filesIn(path) : entry.name.endsWith('.js') ? [path] : []
      }),
    )
  ).flat()
}

const files = await filesIn(join(root, 'src'))
const importPattern =
  /\b(?:import|export)\s+(?:[^;'"\n]*?\s+from\s*)?(['"])([^'"]+)\1|\bimport\s*\(\s*(['"])([^'"]+)\3\s*\)/g

for (const file of files) {
  const source = await readFile(file, 'utf8')
  for (const match of source.matchAll(importPattern)) {
    const specifier = match[2] ?? match[4]
    if (specifier.startsWith('#')) {
      const alias = expectedAliases.find((name) => specifier.startsWith(name.slice(0, -1)))
      if (!alias) {
        errors.push(`${file}: unknown package alias ${specifier}`)
        continue
      }
      if (specifier.endsWith('.js'))
        errors.push(`${file}: package alias must omit .js: ${specifier}`)
    } else if (specifier.startsWith('.')) {
      if (!specifier.endsWith('.js'))
        errors.push(`${file}: relative import must end in .js: ${specifier}`)
    } else {
      continue
    }

    try {
      createRequire(file).resolve(specifier)
    } catch {
      errors.push(`${file}: unresolved internal import ${specifier}`)
    }
  }
}

if (errors.length) {
  console.error(errors.join('\n'))
  process.exitCode = 1
} else {
  console.log(`Validated ${files.length} source files and their internal imports.`)
}
