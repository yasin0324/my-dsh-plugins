/**
 * Compose client.js from src/client.template.js, src/palettes.mjs and the
 * token builder. Run: node tools/build-client.mjs
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { BASE_PALETTES, GLOW_VARIANTS } from '../src/palettes.mjs'
import { makeTokens, applyGlow, contrastRatio } from './token-builder.mjs'

const here = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(here, '..')
const template = fs.readFileSync(path.join(root, 'src/client.template.js'), 'utf8')
const marker = '/*__SYNTHWAVE_THEMES__*/null'
if (!template.includes(marker)) throw new Error('template marker missing')

const baseById = new Map()
for (const palette of BASE_PALETTES) {
  const tokens = makeTokens(palette)
  baseById.set(palette.id, { palette, tokens })
}

const entries = []
function push(id, label, glow, tokens, swatchFrom) {
  const swatch = [
    tokens['--dsw-alias-bg-base'],
    tokens['--dsw-specific-sidebar-fill'],
    swatchFrom[0],
    swatchFrom[1],
    swatchFrom[2],
    tokens['--dsw-alias-brand-primary'],
  ]
  entries.push({ id, label, scheme: 'dark', glow: glow ?? null, tokens, swatch })
}

push('synthwave-fluoromachine', 'Synthwave x Fluoromachine', null, baseById.get('synthwave-fluoromachine').tokens, ['#f92aad', '#36f9f6', '#b57bff'])
for (const glow of GLOW_VARIANTS) {
  const base = baseById.get(glow.baseId)
  if (!base) throw new Error(`missing base palette ${glow.baseId}`)
  const paletteSwatch = [base.tokens['--shiki-token-keyword'], base.tokens['--shiki-token-function'], base.tokens['--shiki-token-string']]
  push(glow.id, glow.label, glow.glow, applyGlow(base.tokens, glow), paletteSwatch)
}
push('synthwave-synthwave84', "SynthWave '84", null, baseById.get('synthwave-synthwave84').tokens, ['#fede5d', '#36f9f6', '#ff8b39'])
push('synthwave-blues', "SynthWave '84 Blues", null, baseById.get('synthwave-blues').tokens, ['#fede5d', '#36f9f6', '#ff8b39'])
push('synthwave-epic', 'Synthwave x Fluoromachine & epic animations', null, baseById.get('synthwave-epic').tokens, ['#f92aad', '#36f9f6', '#b57bff'])

// Order the inline picker grid: Fluoromachine, 84, Blues, Epic, then glow variants grouped after their base.
const order = ['synthwave-fluoromachine', 'synthwave-fluoromachine-glow', 'synthwave-synthwave84', 'synthwave-synthwave84-glow', 'synthwave-blues', 'synthwave-epic']
entries.sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id))

for (const entry of entries) {
  const count = Object.keys(entry.tokens).length
  const expected = entry.glow ? 189 : 185
  if (count !== expected) throw new Error(`${entry.id}: expected ${expected} tokens, got ${count}`)
}

const out = template.replace(marker, () => JSON.stringify(entries))
const target = path.join(root, 'client.js')
fs.writeFileSync(target, out)

console.log(`built client.js: ${(fs.statSync(target).size / 1024).toFixed(1)} KiB, ${entries.length} themes`)
for (const entry of entries) {
  const t = entry.tokens
  const pairs = [
    ['text/bg', t['--dsw-alias-label-primary'], t['--dsw-alias-bg-base']],
    ['text/sidebar', t['--dsw-alias-label-primary'], t['--dsw-specific-sidebar-fill']],
    ['primary btn', t['--dsw-alias-label-primary-foreground'], t['--dsw-alias-button-primary-fill']],
    ['toast', t['--dsw-alias-toast-label'], t['--dsw-alias-toast-bg']],
    ['chip text', t['--dsw-alias-state-business-primary'], t['--dsw-alias-state-business-tertiary']],
    ['warn label', t['--dsw-alias-state-warn-label'], t['--dsw-alias-state-warn-tertiary']],
    ['code fg', t['--shiki-foreground'], t['--dsw-alias-markdown-code-block']],
  ]
  console.log(`  ${entry.id} (${Object.keys(t).length} tokens): ` + pairs.map(([n, a, b]) => `${n} ${contrastRatio(a, b).toFixed(1)}`).join(', '))
}
