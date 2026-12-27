/**
 * Extract the compact Rainglow source corpus from an installed VS Code extension.
 * Usage: node tools/extract-source.mjs [extension-dir] [out-file]
 * Default extension dir: ~/.vscode/extensions/daylerees.rainglow-1.5.2
 * Default out file: themes.source.json (next to tools/)
 */
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(here, '..')
const extDir = process.argv[2] || path.join(os.homedir(), '.vscode/extensions/daylerees.rainglow-1.5.2')
const outFile = process.argv[3] || path.join(root, 'themes.source.json')

const pkg = JSON.parse(fs.readFileSync(path.join(extDir, 'package.json'), 'utf8'))
const contributed = pkg.contributes?.themes ?? []
if (contributed.length === 0) throw new Error(`no contributes.themes in ${extDir}/package.json`)

const SYNTAX_KEYS = ['comment', 'string', 'number', 'constant', 'keyword', 'function', 'parameter', 'tag', 'link']
const SYNTAX_PREDICATES = {
  comment: (scope) => scope === 'comment',
  string: (scope) => scope === 'string',
  number: (scope) => scope === 'constant.numeric',
  constant: (scope) => scope === 'constant.language',
  keyword: (scope) => scope === 'keyword',
  function: (scope) => scope === 'entity.name.function',
  parameter: (scope) => scope === 'variable.parameter',
  tag: (scope) => scope === 'entity.name.tag',
  link: (scope) => (Array.isArray(scope) ? scope.includes('markup.underline.link.markdown') : scope === 'markup.underline.link.markdown'),
}

function pickSyntax(tokenColors, predicate) {
  for (const entry of tokenColors) {
    if (!predicate(entry.scope)) continue
    const color = entry.settings?.foreground
    if (typeof color === 'string' && /^#[0-9a-fA-F]{6}([0-9a-fA-F]{2})?$/.test(color)) return color.toLowerCase()
  }
  return null
}

function luminance(hex) {
  const value = hex.replace('#', '')
  const parts = [0, 2, 4].map((i) => parseInt(value.slice(i, i + 2), 16) / 255)
  const lin = parts.map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
  return 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2]
}

const docs = contributed.map((entry) => {
  const file = path.basename(entry.path)
  const base = file.replace(/\.json$/, '')
  const json = JSON.parse(fs.readFileSync(path.join(extDir, entry.path), 'utf8'))
  if (!json.colors || typeof json.colors !== 'object') throw new Error(`${file}: missing colors`)
  if (!Array.isArray(json.tokenColors)) throw new Error(`${file}: missing tokenColors`)
  const colors = json.colors
  const bg = colors['editor.background']
  if (typeof bg !== 'string' || !/^#[0-9a-fA-F]{6}/.test(bg)) throw new Error(`${file}: bad editor.background ${bg}`)
  const syntax = {}
  for (const key of SYNTAX_KEYS) {
    const value = pickSyntax(json.tokenColors, SYNTAX_PREDICATES[key])
    if (!value) throw new Error(`${file}: tokenColors scope for ${key} not found`)
    syntax[key] = value
  }
  return {
    id: `rainglow-${base}`,
    base,
    label: String(entry.label).replace(/\s*\(rainglow\)\s*$/i, '').trim(),
    scheme: luminance(bg) > 0.4 ? 'light' : 'dark',
    contrast: base.endsWith('-contrast'),
    uiTheme: entry.uiTheme,
    type: json.type,
    colors,
    syntax,
  }
})

const keySet = new Set()
for (const doc of docs) for (const key of Object.keys(doc.colors)) keySet.add(key)
const keys = [...keySet].sort()

const themes = docs.map((doc) => ({
  id: doc.id,
  label: doc.label,
  scheme: doc.scheme,
  contrast: doc.contrast,
  c: keys.map((key) => (typeof doc.colors[key] === 'string' ? doc.colors[key].toLowerCase() : null)),
  s: SYNTAX_KEYS.map((key) => doc.syntax[key]),
}))

const data = {
  meta: {
    extension: `${pkg.publisher}.${pkg.name}`,
    version: pkg.version,
    source: 'https://github.com/rainglow/vscode',
    license: 'MIT',
    copyright: 'Copyright 2017-18 Dayle Rees',
    themes: themes.length,
    keys: keys.length,
    syntaxKeys: SYNTAX_KEYS,
    generatedBy: 'tools/extract-source.mjs',
  },
  keys,
  themes,
}

fs.writeFileSync(outFile, JSON.stringify(data))
const schemes = themes.reduce((acc, t) => ((acc[t.scheme] = (acc[t.scheme] || 0) + 1), acc), {})
console.log(`wrote ${outFile}: ${themes.length} themes, ${keys.length} keys, ${(fs.statSync(outFile).size / 1024).toFixed(0)} KiB, schemes=${JSON.stringify(schemes)}`)
