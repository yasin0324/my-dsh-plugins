/**
 * Extract the four installed Synthwave-family VS Code themes into a compact,
 * self-contained source file. Run: node tools/extract-source.mjs
 * Reads from ~/.vscode/extensions/<extension>/<theme file>.
 */
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(here, '..')
const extRoot = process.argv[2] || path.join(os.homedir(), '.vscode/extensions')

const SOURCES = [
  {
    slug: 'fluoromachine',
    extension: 'webrender.synthwave-x-fluoromachine',
    version: '0.0.15',
    file: 'themes/synthwave-x-fluoromachine.json',
    label: 'Synthwave x Fluoromachine',
    displayName: 'Synthwave x Fluoromachine',
  },
  {
    slug: 'synthwave84',
    extension: 'robbowen.synthwave-vscode',
    version: '0.1.20',
    file: 'themes/synthwave-color-theme.json',
    label: "SynthWave '84",
    displayName: "SynthWave '84",
  },
  {
    slug: 'blues',
    extension: 'sabrsorensen.synthwave-blues',
    version: '0.1.21',
    file: 'themes/synthwave-color-theme.json',
    label: "SynthWave '84 Blues",
    displayName: "SynthWave '84 Blues",
  },
  {
    slug: 'epic',
    extension: 'thecodemonkey.synthwave-x-fluoromachine-epic-animations',
    version: '1.4.13',
    file: 'themes/synthwave-x-fluoromachine.json',
    label: 'Synthwave x Fluoromachine & epic animations',
    displayName: 'Synthwave x Fluoromachine & epic animations',
  },
]

/** Tolerant JSONC reader: strips // and /* comments outside strings and trailing commas. */
function parseJsonc(text, file) {
  let out = ''
  let inString = false
  let escaped = false
  for (let i = 0; i < text.length; i++) {
    const ch = text[i]
    const next = text[i + 1]
    if (inString) {
      out += ch
      if (escaped) escaped = false
      else if (ch === '\\') escaped = true
      else if (ch === '"') inString = false
      continue
    }
    if (ch === '"') { inString = true; out += ch; continue }
    if (ch === '/' && next === '/') {
      while (i < text.length && text[i] !== '\n') i++
      out += '\n'
      continue
    }
    if (ch === '/' && next === '*') {
      i += 2
      while (i < text.length && !(text[i] === '*' && text[i + 1] === '/')) i++
      i++
      continue
    }
    out += ch
  }
  const cleaned = out.replace(/,(\s*[}\]])/g, '$1')
  try {
    return JSON.parse(cleaned)
  } catch (error) {
    throw new Error(`${file}: invalid JSONC (${error.message})`)
  }
}

const themes = SOURCES.map((source) => {
  const file = path.join(extRoot, `${source.extension}-${source.version}`, source.file)
  const raw = fs.readFileSync(file, 'utf8')
  const json = parseJsonc(raw, file)
  if (!json.colors || !Array.isArray(json.tokenColors)) throw new Error(`${file}: missing colors/tokenColors`)
  return {
    slug: source.slug,
    id: `synthwave-${source.slug}`,
    label: source.label,
    extension: `${source.extension}@${source.version}`,
    file: source.file,
    internalName: json.name,
    type: json.type,
    colors: json.colors,
    tokenColors: json.tokenColors.map((entry) => ({
      name: entry.name ?? null,
      scope: entry.scope ?? null,
      foreground: entry.settings?.foreground ?? null,
      fontStyle: entry.settings?.fontStyle ?? null,
    })),
  }
})

const output = {
  meta: {
    generatedBy: 'tools/extract-source.mjs',
    note: 'Curated source colors and tokenColors from the installed VS Code themes; see THIRD-PARTY-NOTICES.md for licenses.',
    themes: themes.map((theme) => ({ slug: theme.slug, id: theme.id, label: theme.label, extension: theme.extension, file: theme.file })),
  },
  themes,
}
const target = path.join(root, 'themes.source.json')
fs.writeFileSync(target, JSON.stringify(output))
console.log(`wrote ${target}: ${themes.length} themes, ${(fs.statSync(target).size / 1024).toFixed(1)} KiB`)
for (const theme of themes) console.log(`  ${theme.id}: colors=${Object.keys(theme.colors).length}, tokenColors=${theme.tokenColors.length}, bg=${theme.colors['editor.background']}`)
