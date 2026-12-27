/**
 * Offline checks for the Heroku Light theme bundle.
 * Run: node test/verify.mjs
 */
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import vm from 'node:vm'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(here, '..')
const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'))
const results = []
const check = (name, fn) => {
  try {
    const detail = fn()
    results.push({ name, ok: true, detail })
  } catch (error) {
    results.push({ name, ok: false, detail: error.message })
  }
}

/** Load client.js in a sandbox and capture its module registration. */
function loadClient() {
  let registration
  const sandbox = { window: { __ModuleLoader__: { load(value) { registration = value } } } }
  vm.runInNewContext(fs.readFileSync(path.join(root, 'client.js'), 'utf8'), sandbox, { filename: 'client.js' })
  assert.ok(registration, 'client.js did not call window.__ModuleLoader__.load')
  return registration
}

function makeTheme(initial) {
  let seq = 0
  const state = {
    preference: initial,
    themes: [
      { id: 'light', colorScheme: 'light', tokens: {} },
      { id: 'dark', colorScheme: 'dark', tokens: {} },
    ],
    registered: [],
  }
  return {
    state,
    register(definition) {
      if (definition.id === 'system') throw new Error('"system" is a preference, not a registrable theme id')
      if (state.themes.some((item) => item.id === definition.id)) throw new Error(`theme "${definition.id}" is already registered`)
      assert.equal(typeof definition.colorScheme, 'string')
      assert.ok(definition.tokens && typeof definition.tokens === 'object')
      state.themes = [...state.themes, Object.freeze({ ...definition })]
      state.registered.push(definition)
      let live = true
      return () => {
        if (!live) return
        live = false
        state.themes = state.themes.filter((item) => item.id !== definition.id)
        if (state.preference === definition.id) state.preference = 'system'
      }
    },
    setTheme(id) {
      if (id !== 'system' && !state.themes.some((item) => item.id === id)) throw new Error(`theme "${id}" is not registered`)
      state.preference = id
    },
    getTheme() {
      return Object.freeze({
        preference: state.preference,
        themes: Object.freeze([...state.themes]),
        revision: seq++,
      })
    },
  }
}

function applyClient(initialPreference) {
  const registration = loadClient()
  const plugin = registration.factory(() => {})
  assert.deepEqual([...plugin.inject], ['theme'])
  const theme = makeTheme(initialPreference)
  let cleanup
  let label
  const ctx = {
    theme,
    effect(fn, description) { label = description; cleanup = fn(); return () => cleanup?.() },
  }
  plugin.apply(ctx)
  return { registration, plugin, theme, cleanup: () => cleanup(), label }
}

check('package manifest and exports', () => {
  assert.equal(pkg.type, 'module')
  assert.equal(pkg.exports['./client'], './client.js')
  assert.equal(pkg.exports['./icon'], './icon.svg')
  assert.equal(pkg.exports['./locale/*.json'], './locale/*.json')
  assert.equal(pkg.dsh.bundle.patch, './cordis.patch.yml')
  assert.equal(pkg.dsh.client.platform, 'web')
  assert.equal(pkg.dsh.client.immediately, true)
  assert.ok(pkg.dsh.client.inject.includes('@deepseek-ai/dsh-client-ui-theme'))
  assert.match(pkg.engines.dsh, /^\^0\.4\.0-rc\.1$/)
  for (const file of ['index.js', 'client.js', 'cordis.patch.yml', 'icon.svg', 'locale/en.json', 'locale/zh.json', 'docs/DETAIL.md', 'docs/DETAIL.zh.md', 'docs/preview.svg', 'README.md', 'THIRD-PARTY-NOTICES.md']) {
    assert.ok(fs.existsSync(path.join(root, file)), `missing ${file}`)
  }
  return 'manifest ok, engines.dsh ^0.4.0-rc.1'
})

check('client registers a light theme with tokens', () => {
  const { registration, theme } = applyClient('system')
  assert.equal(registration.id, pkg.name)
  const definition = theme.state.registered[0]
  assert.equal(definition.id, 'rainglow-heroku-light')
  assert.equal(definition.colorScheme, 'light')
  const entries = Object.entries(definition.tokens)
  assert.ok(entries.length > 150, `expected a broad token table, got ${entries.length}`)
  for (const [name, value] of entries) {
    assert.ok(name.startsWith('--'), `token ${name} must be a CSS custom property`)
    assert.equal(typeof value, 'string')
    assert.ok(value.trim().length > 0, `token ${name} has an empty value`)
  }
  assert.equal(new Set(entries.map(([name]) => name)).size, entries.length, 'duplicate token names')
  return `${entries.length} tokens registered`
})

check('apply activates the theme and disposal restores the previous preference', () => {
  for (const initial of ['dark', 'light', 'system']) {
    const { theme, cleanup, label } = applyClient(initial)
    assert.equal(theme.state.preference, 'rainglow-heroku-light')
    assert.ok(theme.state.themes.some((item) => item.id === 'rainglow-heroku-light'))
    assert.ok(label && label.includes('heroku-light-theme'))
    cleanup()
    assert.equal(theme.state.preference, initial, `previous preference ${initial} was not restored`)
    assert.equal(theme.state.themes.some((item) => item.id === 'rainglow-heroku-light'), false, 'theme stayed registered after disposal')
  }
  return 'restores dark / light / system'
})

check('disposal does not override a theme the user picked meanwhile', () => {
  const { theme, cleanup } = applyClient('dark')
  theme.setTheme('light')
  cleanup()
  assert.equal(theme.state.preference, 'light')
  return 'user choice kept'
})

check('re-applying after disposal works (HMR / toggle)', () => {
  const first = applyClient('dark')
  first.cleanup()
  assert.equal(first.theme.state.preference, 'dark')
  const registration = loadClient()
  const secondTheme = first.theme
  let cleanup
  const plugin = registration.factory(() => {})
  plugin.apply({ theme: secondTheme, effect(fn) { cleanup = fn() } })
  assert.equal(secondTheme.state.preference, 'rainglow-heroku-light')
  cleanup()
  assert.equal(secondTheme.state.preference, 'dark')
  return 'register → dispose → register ok'
})

check('DSH alias-token coverage (installed ui-theme stylesheet)', () => {
  const base = process.env.DSH_INSTALL_DIR
    ? path.resolve(process.env.DSH_INSTALL_DIR, '../dsh-client-ui-theme/src/styles')
    : '/Applications/DeepSeek Harness.app/Contents/Resources/app/dsh/node_modules/@deepseek-ai/dsh-client-ui-theme/src/styles'
  const css = fs.readFileSync(path.join(base, 'design-platform.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')
  const lightBlocks = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].filter(([, selector]) => selector.trim() === 'body')
  assert.ok(lightBlocks.length > 0, 'light body blocks not found in design-platform.css')
  const declared = [...new Set(lightBlocks.flatMap(([, , body]) =>
    [...body.matchAll(/(--dsw-[a-z0-9-]+)\s*:/g)].map((match) => match[1])))]
  const aliases = declared.filter((name) => name.startsWith('--dsw-alias-'))
  assert.ok(aliases.length >= 130, `expected the full alias layer, found ${aliases.length}`)
  const { theme } = applyClient('system')
  const tokens = theme.state.registered[0].tokens
  const missing = aliases.filter((name) => !(name in tokens))
  assert.deepEqual(missing, [], `alias tokens missing: ${missing.join(', ')}`)

  const shiki = fs.readFileSync(path.join(base, 'shiki.css'), 'utf8')
  const shikiTokens = [...new Set([...shiki.matchAll(/(--shiki-[a-z0-9-]+)\s*:/g)].map((match) => match[1]))]
  const missingShiki = shikiTokens.filter((name) => !(name in tokens))
  assert.deepEqual(missingShiki, [], `shiki tokens missing: ${missingShiki.join(', ')}`)

  const specific = declared.filter((name) => name.startsWith('--dsw-specific-') || name === '--dsw-menu-surface-fill')
  const missingSpecific = specific.filter((name) => !(name in tokens))
  assert.deepEqual(missingSpecific, [], `specific tokens missing: ${missingSpecific.join(', ')}`)
  return `${aliases.length}/${aliases.length} alias, ${shikiTokens.length}/${shikiTokens.length} shiki, ${specific.length}/${specific.length} specific`
})

check('display resources and locale metadata', () => {
  const icon = fs.statSync(path.join(root, 'icon.svg'))
  assert.ok(icon.size < 256 * 1024)
  const preview = fs.statSync(path.join(root, 'docs/preview.svg'))
  assert.ok(preview.size < 1024 * 1024)
  const previewSvg = fs.readFileSync(path.join(root, 'docs/preview.svg'), 'utf8')
  assert.match(previewSvg, /^<svg[^>]*width="640"[^>]*height="360"[^>]*viewBox="0 0 640 360"/)
  for (const [file, detail] of [['locale/en.json', 'docs/DETAIL.md'], ['locale/zh.json', 'docs/DETAIL.zh.md']]) {
    const meta = JSON.parse(fs.readFileSync(path.join(root, file), 'utf8')).meta
    assert.ok(meta.title && meta.description, `${file} lacks title/description`)
    assert.equal(meta.detail, detail)
    const lines = fs.readFileSync(path.join(root, detail), 'utf8').trim().split('\n')
    assert.equal(lines.length, 1, `${detail} must contain exactly one image line`)
    assert.match(lines[0], /^!\[[^\]]+\]\(preview\.svg\)$/)
  }
  return 'icon + preview + en/zh metadata ok'
})

let failed = 0
for (const result of results) {
  if (!result.ok) failed++
  console.log(`${result.ok ? 'PASS' : 'FAIL'}  ${result.name}${result.detail ? ` — ${result.detail}` : ''}`)
}
console.log(`\n${results.length - failed}/${results.length} checks passed`)
process.exit(failed === 0 ? 0 : 1)
