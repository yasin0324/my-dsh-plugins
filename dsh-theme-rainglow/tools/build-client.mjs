/**
 * Compose client.js from src/client.template.js, themes.source.json and
 * src/heroku-light.overrides.json. Run: node tools/build-client.mjs
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(here, '..')
const template = fs.readFileSync(path.join(root, 'src/client.template.js'), 'utf8')
const source = JSON.parse(fs.readFileSync(path.join(root, 'themes.source.json'), 'utf8'))
const overrides = JSON.parse(fs.readFileSync(path.join(root, 'src/heroku-light.overrides.json'), 'utf8'))

for (const marker of ['/*__RAINGLOW_DATA__*/null', '/*__RAINGLOW_OVERRIDES__*/null']) {
  if (!template.includes(marker)) throw new Error(`template marker missing: ${marker}`)
}
if (source.themes.length !== 325) throw new Error(`expected 325 themes, got ${source.themes.length}`)
if (Object.keys(overrides).length !== 1 || Object.keys(overrides['rainglow-heroku-light'] ?? {}).length !== 180) throw new Error('expected one override entry with 180 tokens for rainglow-heroku-light')

const json = JSON.stringify(source)
const out = template
  .replace('/*__RAINGLOW_DATA__*/null', () => json)
  .replace('/*__RAINGLOW_OVERRIDES__*/null', () => JSON.stringify(overrides))

const target = path.join(root, 'client.js')
fs.writeFileSync(target, out)
console.log(`built client.js: ${(fs.statSync(target).size / 1024).toFixed(1)} KiB (themes=${source.themes.length}, source=${(json.length / 1024).toFixed(1)} KiB)`)
