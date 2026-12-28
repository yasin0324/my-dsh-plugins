/**
 * Offline checks for the Synthwave themes bundle (and its coexistence with the
 * Rainglow pack). Run: node test/verify.mjs
 */
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import vm from 'node:vm'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(here, '..')
const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'))
const source = JSON.parse(fs.readFileSync(path.join(root, 'themes.source.json'), 'utf8'))
const rainglowClient = path.resolve(root, '../dsh-theme-rainglow/client.js')
const checks = []
const check = (name, fn) => { checks.push({ name, fn }) }
const tick = () => new Promise((resolve) => setTimeout(resolve, 0))

const DSH_STYLES = process.env.DSH_INSTALL_DIR
  ? path.resolve(process.env.DSH_INSTALL_DIR, '../dsh-client-ui-theme/src/styles')
  : '/Applications/DeepSeek Harness.app/Contents/Resources/app/dsh/node_modules/@deepseek-ai/dsh-client-ui-theme/src/styles'

const REQUIRED_CSS = path.join(DSH_STYLES, 'design-platform.css')
const SHIKI_CSS = path.join(DSH_STYLES, 'shiki.css')

function createFakeReact() {
  return {
    createElement(type, props) {
      return { type, props: props || {}, children: Array.prototype.slice.call(arguments, 2) }
    },
    useState(initial) { return [typeof initial === 'function' ? initial() : initial, () => {}] },
    useRef(initial) { return { current: initial } },
    useEffect() {},
  }
}

function collectElements(node, out) {
  if (node == null || typeof node === 'boolean') return
  if (Array.isArray(node)) { node.forEach((child) => collectElements(child, out)); return }
  if (typeof node !== 'object') return
  if (typeof node.type === 'string') out.push(node)
  if (node.children) collectElements(node.children, out)
}

function makeDom() {
  const attributes = new Map()
  return {
    attributes,
    body: {
      setAttribute(name, value) { attributes.set(name, String(value)) },
      removeAttribute(name) { attributes.delete(name) },
      hasAttribute(name) { return attributes.has(name) },
      getAttribute(name) { return attributes.has(name) ? attributes.get(name) : null },
    },
    head: null,
  }
}

function loadBundle(file, storage, dom) {
  let registration
  const sandbox = {
    window: {
      __ModuleLoader__: { load(value) { registration = value } },
      localStorage: {
        getItem(key) { return Object.prototype.hasOwnProperty.call(storage, key) ? storage[key] : null },
        setItem(key, value) { storage[key] = String(value) },
      },
    },
    document: dom,
    setTimeout,
    clearTimeout,
  }
  vm.runInNewContext(fs.readFileSync(file, 'utf8'), sandbox, { filename: path.basename(file) })
  assert.ok(registration, `${path.basename(file)} did not call window.__ModuleLoader__.load`)
  return registration
}

/** Fake durable ui-theme settings scope. */
function makeForm(init = {}) {
  const status = init.status ?? 'ready'
  const form = {
    snapshot: {
      status,
      value: status === 'ready' ? (init.value ?? { preference: init.preference ?? 'system', fontSize: 14 }) : undefined,
      user: init.user,
      base: undefined,
      revision: 1,
      writable: true,
    },
    adopters: [],
    subscribers: [],
    getSnapshot() { return form.snapshot },
    subscribe(fn) {
      form.subscribers.push(fn)
      return () => { form.subscribers = form.subscribers.filter((item) => item !== fn) }
    },
    adoptNow() { form.adopters.forEach((fn) => fn(form.snapshot)) },
    publish(patch, { adopt = true } = {}) {
      form.snapshot = { ...form.snapshot, ...patch, revision: form.snapshot.revision + 1 }
      if (adopt) form.adoptNow()
      form.subscribers.slice().forEach((fn) => fn())
    },
  }
  return form
}

function makeTheme(initial = 'system') {
  const state = {
    preference: initial,
    themes: [{ id: 'light', colorScheme: 'light', tokens: {} }, { id: 'dark', colorScheme: 'dark', tokens: {} }],
    listeners: [],
  }
  const theme = {
    state,
    register(definition) {
      if (definition.id === 'system') throw new Error('"system" is not registrable')
      if (state.themes.some((item) => item.id === definition.id)) throw new Error(`theme "${definition.id}" is already registered`)
      state.themes.push(definition)
      let live = true
      return () => {
        if (!live) return
        live = false
        state.themes = state.themes.filter((item) => item !== definition)
        if (state.preference === definition.id) state.preference = 'system'
      }
    },
    setTheme(id) {
      if (id !== 'system' && !state.themes.some((item) => item.id === id)) throw new Error(`theme "${id}" is not registered`)
      if (state.preference === id) return
      state.preference = id
      state.listeners.forEach((listener) => listener(theme.getTheme()))
    },
    getTheme() {
      return { preference: state.preference, themes: state.themes.slice(), revision: 0 }
    },
  }
  return theme
}

/**
 * Apply one client bundle with a fake client context. The fake mirrors the real
 * ThemeRuntime.adopt ordering: when a host snapshot is published, adoption
 * resets a third-party preference to the durable built-in value BEFORE the
 * plugin's own configForms subscriber runs.
 */
function mountPlugin({ file = path.join(root, 'client.js'), storage = {}, initial = 'system', theme, form, dom, captured = {} } = {}) {
  const react = createFakeReact()
  const documentStub = dom ?? makeDom()
  const registration = loadBundle(file, storage, documentStub)
  const plugin = registration.factory((name) => {
    assert.equal(name, 'react')
    return react
  })
  const durableForm = form ?? makeForm({ preference: initial })
  const themeService = theme ?? makeTheme(initial)
  durableForm.adopters.push((snap) => {
    if (snap.status !== 'ready' || !snap.value) return
    const durable = snap.value.preference
    if (typeof durable !== 'string') return
    if (themeService.state.preference !== durable) {
      themeService.state.preference = durable
      themeService.state.listeners.forEach((listener) => listener(themeService.getTheme()))
    }
  })
  const cleanups = []
  const ctx = {
    theme: themeService,
    configForms: { get(ns) { assert.equal(ns, 'ui-theme'); return durableForm } },
    locale: {
      dictionaries: {},
      register(ns, dicts) { this.dictionaries[ns] = dicts; return () => {} },
    },
    slots: {
      inject(key, callback) { callback(); return () => {} },
      register(options, Component) {
        captured.slot = { key: options.name, options, Component }
        return () => {}
      },
    },
    effect(fn) {
      const cleanup = fn()
      if (typeof cleanup === 'function') cleanups.push(cleanup)
      return () => {}
    },
    on(event, listener) {
      themeService.state.listeners.push(listener)
      return () => { themeService.state.listeners = themeService.state.listeners.filter((item) => item !== listener) }
    },
  }
  plugin.apply(ctx)
  return {
    plugin, react, theme: themeService, form: durableForm, ctx, captured, storage, document: documentStub,
    cleanup() { for (const fn of cleanups.splice(0)) fn() },
  }
}

function renderComponent(m, captured, states = []) {
  const injected = captured.slot.options.inject()
  const dict = m.ctx.locale.dictionaries[captured.slot.options.locale].zh
  const t = (key, params) => {
    let text = dict[key] ?? key
    if (params) text = text.replace(/\{(\w+)\}/g, (match, name) => (name in params ? String(params[name]) : match))
    return text
  }
  const props = Object.assign({ t, useTheme: (selector) => selector(m.theme.getTheme()) }, injected)
  const tree = captured.slot.Component(props)
  const elements = []
  collectElements(tree, elements)
  return { tree, elements, props }
}

function synthwaveThemes() {
  const m = mountPlugin({ captured: {} })
  return new Map(m.theme.state.themes.filter((item) => item.id.startsWith('synthwave-')).map((item) => [item.id, item]))
}

function parseColor(value) {
  const match = /^#([0-9a-f]{6})([0-9a-f]{2})?$/i.exec(value)
  if (match) {
    const hex = match[1]
    return {
      r: parseInt(hex.slice(0, 2), 16), g: parseInt(hex.slice(2, 4), 16), b: parseInt(hex.slice(4, 6), 16),
      a: match[2] ? parseInt(match[2], 16) / 255 : 1,
    }
  }
  const rgba = /^rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)$/.exec(value)
  if (rgba) return { r: +rgba[1], g: +rgba[2], b: +rgba[3], a: rgba[4] === undefined ? 1 : +rgba[4] }
  return null
}

function luminance(color) {
  const c = parseColor(color)
  const channels = [c.r, c.g, c.b].map((v) => {
    const s = v / 255
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2]
}

function contrast(a, b) {
  const la = luminance(a)
  const lb = luminance(b)
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05)
}

/* ---------------- manifest & resources ---------------- */

check('package manifest and display resources', () => {
  assert.equal(pkg.name, 'dsh-theme-synthwave')
  assert.equal(pkg.type, 'module')
  assert.equal(pkg.exports['./client'], './client.js')
  assert.equal(pkg.exports['./icon'], './icon.svg')
  assert.equal(pkg.dsh.bundle.patch, './cordis.patch.yml')
  assert.equal(pkg.dsh.client.platform, 'web')
  assert.equal(pkg.dsh.client.immediately, true)
  assert.ok(pkg.dsh.client.inject.includes('@deepseek-ai/dsh-client-ui-theme'))
  assert.match(pkg.engines.dsh, /^\^0\.4\.0-rc\.1$/)
  for (const file of ['index.js', 'client.js', 'themes.source.json', 'cordis.patch.yml', 'icon.svg', 'locale/en.json', 'locale/zh.json', 'docs/DETAIL.md', 'docs/DETAIL.zh.md', 'docs/preview.svg', 'README.md', 'THIRD-PARTY-NOTICES.md', 'LICENSE']) {
    assert.ok(fs.existsSync(path.join(root, file)), `missing ${file}`)
  }
  assert.ok(fs.statSync(path.join(root, 'icon.svg')).size < 256 * 1024)
  assert.ok(fs.statSync(path.join(root, 'docs/preview.svg')).size < 1024 * 1024)
  for (const [file, detail] of [['locale/en.json', 'docs/DETAIL.md'], ['locale/zh.json', 'docs/DETAIL.zh.md']]) {
    const meta = JSON.parse(fs.readFileSync(path.join(root, file), 'utf8')).meta
    assert.equal(meta.detail, detail)
    assert.ok(meta.title && meta.description)
    const lines = fs.readFileSync(path.join(root, detail), 'utf8').trim().split('\n')
    assert.equal(lines.length, 1)
    assert.match(lines[0], /^!\[[^\]]+\]\(preview\.svg\)$/)
  }
  return 'manifest, icon, preview and en/zh metadata ok'
})

check('source corpus: four installed Synthwave themes', () => {
  assert.equal(source.themes.length, 4)
  const bySlug = Object.fromEntries(source.themes.map((theme) => [theme.slug, theme]))
  assert.deepEqual(Object.keys(bySlug).sort(), ['blues', 'epic', 'fluoromachine', 'synthwave84'])
  assert.equal(bySlug.fluoromachine.colors['editor.background'], '#200933')
  assert.equal(bySlug.synthwave84.colors['editor.background'], '#262335')
  assert.equal(bySlug.blues.colors['editor.background'], '#002335')
  assert.equal(bySlug.epic.colors['editor.background'], '#262335')
  assert.equal(bySlug.fluoromachine.internalName, 'SynthWave 84')
  assert.equal(bySlug.fluoromachine.tokenColors.length, 64)
  assert.equal(bySlug.synthwave84.tokenColors.length, 88)
  assert.equal(bySlug.blues.tokenColors.length, 88)
  assert.equal(bySlug.epic.tokenColors.length, 60)
  assert.match(bySlug.fluoromachine.extension, /^webrender\.synthwave-x-fluoromachine@0\.0\.15$/)
  assert.match(bySlug.synthwave84.extension, /^robbowen\.synthwave-vscode@0\.1\.20$/)
  assert.match(bySlug.blues.extension, /^sabrsorensen\.synthwave-blues@0\.1\.21$/)
  assert.match(bySlug.epic.extension, /^thecodemonkey\.synthwave-x-fluoromachine-epic-animations@1\.4\.13$/)
  return '4 themes: Fluoromachine, SynthWave 84 (JSONC), Blues (JSONC), epic animations'
})

/* ---------------- registration & UI ---------------- */

check('apply registers six themes, activates Fluoromachine by default and adds the settings row', () => {
  const captured = {}
  const m = mountPlugin({ captured, form: makeForm({ preference: 'system' }) })
  const ours = m.theme.state.themes.filter((item) => item.id.startsWith('synthwave-'))
  assert.equal(ours.length, 6)
  assert.deepEqual(ours.map((item) => item.id), [
    'synthwave-fluoromachine', 'synthwave-fluoromachine-glow',
    'synthwave-synthwave84', 'synthwave-synthwave84-glow',
    'synthwave-blues', 'synthwave-epic',
  ])
  assert.equal(ours.filter((item) => item.colorScheme === 'dark').length, 6)
  assert.equal(m.theme.state.preference, 'synthwave-fluoromachine')
  assert.equal(m.storage['dsh.synthwave.selected'], 'synthwave-fluoromachine')
  assert.equal(m.storage['dsh.theme.family'], 'dsh-theme-synthwave')
  assert.equal(m.document.body.hasAttribute('data-dsh-synthwave-glow'), false, 'classic default has no glow attribute')
  assert.equal(captured.slot.key, 'settings.general.item')
  assert.equal(captured.slot.options.id, 'synthwave-themes')
  assert.equal(captured.slot.options.order, 13)
  assert.equal(captured.slot.options.locale, 'settings.synthwave')
  assert.ok(m.ctx.locale.dictionaries['settings.synthwave'].zh.title)
  assert.ok(m.plugin.inject.includes('configForms'))
  return '6 registered (4 classic + 2 glow), default synthwave-fluoromachine, row order 13'
})

check('card grid renders all six themes and applies them instantly; glow attribute follows selection', () => {
  const captured = {}
  const m = mountPlugin({ captured })
  const { elements } = renderComponent(m, captured)
  const cards = elements.filter((el) => el.type === 'button' && String(el.props.className || '').includes('syn-card'))
  assert.equal(cards.length, 6)
  assert.equal(cards[0].props['aria-pressed'], true)
  const glowCard = cards.find((el) => el.props.key === 'synthwave-fluoromachine-glow')
  assert.ok(glowCard)
  const preview = []
  collectElements(glowCard.children, preview)
  const bars = preview.filter((el) => el.type === 'i')
  assert.equal(bars.length, 4, 'preview shows four syntax/accent color bars')
  glowCard.props.onClick()
  assert.equal(m.theme.state.preference, 'synthwave-fluoromachine-glow')
  assert.equal(m.document.body.getAttribute('data-dsh-synthwave-glow'), 'fluoromachine')
  assert.equal(m.storage['dsh.synthwave.selected'], 'synthwave-fluoromachine-glow')

  const classicCard = cards.find((el) => el.props.key === 'synthwave-synthwave84')
  classicCard.props.onClick()
  assert.equal(m.theme.state.preference, 'synthwave-synthwave84')
  assert.equal(m.document.body.hasAttribute('data-dsh-synthwave-glow'), false, 'classic theme removes the glow attribute')

  const neonDreams = cards.find((el) => el.props.key === 'synthwave-synthwave84-glow')
  neonDreams.props.onClick()
  assert.equal(m.theme.state.preference, 'synthwave-synthwave84-glow')
  assert.equal(m.document.body.getAttribute('data-dsh-synthwave-glow'), 'synthwave84')

  const builtin = elements.find((el) => el.type === 'button' && String(el.props.className || '').includes('syn-builtin-btn') && el.children.includes('深色'))
  assert.ok(builtin, 'built-in dark button renders')
  builtin.props.onClick()
  assert.equal(m.theme.state.preference, 'dark')
  assert.equal(m.storage['dsh.theme.family'], 'builtin')
  assert.equal(m.document.body.hasAttribute('data-dsh-synthwave-glow'), false)
  return '6 cards, instant apply, glow attr fluoromachine/synthwave84/none, built-in button exits'
})

/* ---------------- persistence & host adoption ---------------- */

check('fresh install stays passive while another pack owns the family; picking a card claims ownership', async () => {
  const captured = {}
  const storage = { 'dsh.rainglow.selected': 'rainglow-heroku-light', 'dsh.theme.family': 'dsh-theme-rainglow' }
  const m = mountPlugin({ captured, storage, initial: 'system', form: makeForm({ preference: 'system' }) })
  assert.equal(m.theme.state.preference, 'system', 'a fresh second pack must not steal the active theme on load')
  assert.equal(storage['dsh.theme.family'], 'dsh-theme-rainglow')
  assert.equal(storage['dsh.synthwave.selected'], undefined, 'no selection is written while passive')
  const { elements } = renderComponent(m, captured)
  const cards = elements.filter((el) => el.type === 'button' && String(el.props.className || '').includes('syn-card'))
  cards.find((el) => el.props.key === 'synthwave-blues').props.onClick()
  assert.equal(m.theme.state.preference, 'synthwave-blues')
  assert.equal(storage['dsh.theme.family'], 'dsh-theme-synthwave')
  m.form.publish({ value: { preference: 'system', fontSize: 16 } })
  assert.equal(m.theme.state.preference, 'synthwave-blues', 'new owner re-asserts after host adoption')
  assert.equal(storage['dsh.theme.family'], 'dsh-theme-synthwave')
  return 'passive on load; first card click claims ownership and survives host adoption'
})

check('deferred adopt after a host ui-theme write (font change) does not surrender ownership', async () => {
  const captured = {}
  const m = mountPlugin({ captured, form: makeForm({ preference: 'system' }) })
  captured.slot.options.inject().applyTheme('synthwave-fluoromachine-glow')
  assert.equal(m.document.body.getAttribute('data-dsh-synthwave-glow'), 'fluoromachine')
  // Host snapshot arrives while ThemeRuntime has its own write pending: its adopt() is deferred.
  m.form.publish({ value: { preference: 'system', fontSize: 15 } }, { adopt: false })
  assert.equal(m.theme.state.preference, 'synthwave-fluoromachine-glow', 'theme still active while the host write is pending')
  // The write settles; ThemeRuntime.adopt() now resets to the durable built-in and emits theme/change with NO form notification.
  m.form.adoptNow()
  assert.equal(m.theme.state.preference, 'synthwave-fluoromachine-glow', 're-asserted after the deferred adopt')
  assert.equal(m.document.body.getAttribute('data-dsh-synthwave-glow'), 'fluoromachine', 'glow layer restored')
  await tick()
  assert.equal(m.theme.state.preference, 'synthwave-fluoromachine-glow')
  assert.equal(m.storage['dsh.synthwave.selected'], 'synthwave-fluoromachine-glow', 'built-in echo was not persisted')
  assert.equal(m.storage['dsh.theme.family'], 'dsh-theme-synthwave', 'ownership was not surrendered')
  const { elements } = renderComponent(m, captured)
  const selected = elements.find((el) => el.type === 'button' && el.props['aria-pressed'] === true)
  assert.equal(selected.props.key, 'synthwave-fluoromachine-glow', 'card grid still reflects the owned theme')
  return 'pending host write → deferred adopt reset → re-assert + glow restored; saved & family intact'
})

check('host adoption re-asserts the owned Synthwave theme and its glow layer', async () => {
  const captured = {}
  const form = makeForm({ status: 'loading' })
  const m = mountPlugin({ captured, form, storage: { 'dsh.synthwave.selected': 'synthwave-synthwave84-glow', 'dsh.theme.family': 'dsh-theme-synthwave' } })
  assert.equal(m.theme.state.preference, 'system', 'waits for the host section instead of racing adoption')
  form.publish({ status: 'ready', value: { preference: 'system', fontSize: 14 } })
  assert.equal(m.theme.state.preference, 'synthwave-synthwave84-glow')
  assert.equal(m.document.body.getAttribute('data-dsh-synthwave-glow'), 'synthwave84')
  form.publish({ value: { preference: 'system', fontSize: 16 } })
  assert.equal(m.theme.state.preference, 'synthwave-synthwave84-glow', 're-asserted synchronously after host adoption')
  assert.equal(m.document.body.getAttribute('data-dsh-synthwave-glow'), 'synthwave84')
  await tick()
  assert.equal(m.theme.state.preference, 'synthwave-synthwave84-glow')
  assert.equal(m.storage['dsh.synthwave.selected'], 'synthwave-synthwave84-glow', 'built-in echo was not persisted over the choice')
  assert.equal(m.storage['dsh.theme.family'], 'dsh-theme-synthwave')
  return 'startup wait, adoption re-assert, glow attr restored, saved id intact'
})

check('restart restores the saved Synthwave theme; explicit durable Appearance preferences are respected', () => {
  const first = mountPlugin({ captured: {} })
  first.captured.slot.options.inject().applyTheme('synthwave-blues')
  const second = mountPlugin({ storage: { ...first.storage }, captured: {} })
  assert.equal(second.theme.state.preference, 'synthwave-blues')

  const third = mountPlugin({ form: makeForm({ preference: 'dark', user: { preference: 'dark' } }), initial: 'dark', captured: {} })
  assert.equal(third.theme.state.preference, 'dark')
  assert.equal(third.storage['dsh.theme.family'], 'builtin')
  assert.equal(third.storage['dsh.synthwave.selected'], 'dark')
  return 'saved synthwave-blues restored; explicit durable dark honoured on first enable'
})

check('choosing a built-in appearance in Settings is remembered across reloads', async () => {
  const captured = {}
  const m = mountPlugin({ captured })
  const injected = captured.slot.options.inject()
  injected.applyTheme('synthwave-fluoromachine-glow')
  m.theme.setTheme('light')
  await tick()
  assert.equal(m.storage['dsh.synthwave.selected'], 'light')
  assert.equal(m.storage['dsh.theme.family'], 'builtin')
  assert.equal(m.theme.state.preference, 'light')
  m.form.publish({ value: { preference: 'light', fontSize: 15 } })
  await tick()
  assert.equal(m.theme.state.preference, 'light', 'built-in choice survives host echoes and font changes')
  const again = mountPlugin({ storage: { ...m.storage }, form: makeForm({ preference: 'light' }), initial: 'light', captured: {} })
  assert.equal(again.theme.state.preference, 'light')
  return 'manual built-in click persisted; reload stays light'
})

check('disposal restores the previous preference, removes the glow attribute and keeps the saved choice', () => {
  const captured = {}
  const m = mountPlugin({ initial: 'dark', form: makeForm({ preference: 'dark' }), captured })
  captured.slot.options.inject().applyTheme('synthwave-fluoromachine-glow')
  assert.equal(m.document.body.getAttribute('data-dsh-synthwave-glow'), 'fluoromachine')
  m.cleanup()
  assert.equal(m.theme.state.preference, 'dark')
  assert.equal(m.theme.state.themes.some((item) => item.id.startsWith('synthwave-')), false)
  assert.equal(m.document.body.hasAttribute('data-dsh-synthwave-glow'), false, 'glow layer removed with the plugin')
  assert.equal(m.storage['dsh.synthwave.selected'], 'synthwave-fluoromachine-glow')
  assert.equal(m.storage['dsh.theme.family'], 'builtin', 'ownership released on dispose (previous was a built-in preference)')
  assert.ok(Number(m.storage['dsh.theme.resume.synthwave']) > 0, 'resume stamp written for hot reload')
  assert.equal(m.theme.state.listeners.length, 0)

  // Hot reload / immediate re-enable inside the resume window re-applies the saved theme.
  const reenabled = mountPlugin({ storage: { ...m.storage }, form: makeForm({ preference: 'dark' }), initial: 'dark', captured: {} })
  assert.equal(reenabled.theme.state.preference, 'synthwave-fluoromachine-glow')
  assert.equal(reenabled.document.body.getAttribute('data-dsh-synthwave-glow'), 'fluoromachine')
  assert.equal(reenabled.storage['dsh.theme.family'], 'dsh-theme-synthwave')
  assert.equal(reenabled.storage['dsh.theme.resume.synthwave'], '')

  // After the resume window a pack whose family is owned elsewhere stays passive.
  const stale = { ...m.storage, 'dsh.theme.family': 'dsh-theme-rainglow', 'dsh.theme.resume.synthwave': String(Date.now() - 10000) }
  const passive = mountPlugin({ storage: stale, form: makeForm({ preference: 'system' }), captured: {} })
  assert.equal(passive.theme.state.preference, 'system', 'stale resume stamp must not reclaim ownership')
  assert.equal(stale['dsh.theme.family'], 'dsh-theme-rainglow')
  return 'restores dark + hands ownership off on dispose; resume window re-applies; stale stamp stays passive'
})

check('duplicate theme ids abort before any partial registration', () => {
  const theme = makeTheme('system')
  theme.register({ id: 'synthwave-blues', colorScheme: 'dark', tokens: {} })
  const before = theme.state.themes.length
  assert.throws(
    () => mountPlugin({ theme, form: makeForm({ preference: 'system' }), captured: {} }),
    /already registered by another plugin: synthwave-blues/,
  )
  assert.equal(theme.state.themes.length, before)
  assert.equal(theme.state.listeners.length, 0)
  return 'preflight conflict check, zero leaked registrations'
})

/* ---------------- token invariants ---------------- */

check('token maps: 185 tokens per classic theme, 189 for glow variants, all well-formed', () => {
  const themes = [...synthwaveThemes().values()]
  assert.equal(themes.length, 6)
  const required = [
    ...(fs.existsSync(REQUIRED_CSS)
      ? [...new Set([...fs.readFileSync(REQUIRED_CSS, 'utf8').matchAll(/(--dsw-alias-[a-z0-9-]+)\s*:/g)].map((m) => m[1]))]
      : []),
    ...(fs.existsSync(SHIKI_CSS)
      ? [...new Set([...fs.readFileSync(SHIKI_CSS, 'utf8').matchAll(/(--shiki-[a-z0-9-]+)\s*:/g)].map((m) => m[1]))]
      : []),
  ]
  const shadowKeys = ['--dsw-shadow-lv1', '--dsw-shadow-lv1-blur', '--dsw-shadow-lv2', '--dsw-shadow-lv3']
  let total = 0
  for (const theme of themes) {
    const isGlow = theme.id.endsWith('-glow')
    const names = Object.keys(theme.tokens)
    assert.equal(names.length, isGlow ? 189 : 185, `${theme.id}: ${names.length}`)
    for (const extra of shadowKeys) {
      assert.equal(extra in theme.tokens, isGlow, `${theme.id}: ${extra}`)
      if (isGlow) assert.match(theme.tokens[extra], /rgba\(/, `${theme.id}: ${extra} should be a neon shadow`)
    }
    for (const name of names) {
      const value = theme.tokens[name]
      assert.equal(typeof value, 'string')
      assert.ok(value.trim().length > 0, `${theme.id} ${name} empty`)
      assert.ok(!/undefined|NaN|\[object/i.test(value), `${theme.id} ${name}: suspicious ${value}`)
    }
    for (const name of required) assert.ok(name in theme.tokens, `${theme.id}: missing ${name}`)
    for (const name of ['--dsw-alias-bg-base', '--dsw-alias-label-primary', '--dsw-alias-brand-primary']) {
      assert.ok(parseColor(theme.tokens[name]), `${theme.id} ${name} not a solid color`)
    }
    assert.equal(luminance(theme.tokens['--dsw-alias-bg-base']) < 0.4, true, `${theme.id}: dark background expected`)
    /* macOS windowed frosted glass: theme-hued tint translucent enough to show vibrancy, opaque enough to keep the hue. */
    const fill = parseColor(theme.tokens['--dsw-specific-sidebar-fill'])
    const tint = parseColor(theme.tokens['--dsw-specific-sidebar-tint'])
    assert.ok(tint, `${theme.id}: sidebar tint must parse`)
    assert.deepEqual([tint.r, tint.g, tint.b], [fill.r, fill.g, fill.b], `${theme.id}: tint must use the sidebar fill hue`)
    assert.ok(tint.a >= 0.80 && tint.a <= 0.92, `${theme.id}: tint alpha ${tint.a} must stay in the frosted-glass window 0.80..0.92`)
    for (const [wash, clear] of [['--dsw-specific-sidebar-wash-top', '--dsw-specific-sidebar-wash-top-clear'], ['--dsw-specific-sidebar-wash-bottom', '--dsw-specific-sidebar-wash-bottom-clear']]) {
      const w = parseColor(theme.tokens[wash])
      const c = parseColor(theme.tokens[clear])
      assert.ok(w.a > 0.05 && w.a <= 0.20, `${theme.id}: ${wash} alpha ${w.a} must be a subtle wash`)
      assert.equal(c.a, 0, `${theme.id}: ${clear} must be transparent`)
      assert.deepEqual([w.r, w.g, w.b], [c.r, c.g, c.b], `${theme.id}: ${wash} must fade its own color to transparent`)
    }
    total += names.length
  }
  return `${themes.length} themes, ${total} token values, ${required.length} required DSH tokens covered`
})

check('curated anchors match the four source palettes and the two glow interpretations', () => {
  const themes = synthwaveThemes()
  const expectedBg = {
    'synthwave-fluoromachine': '#200933',
    'synthwave-fluoromachine-glow': '#200933',
    'synthwave-synthwave84': '#262335',
    'synthwave-synthwave84-glow': '#262335',
    'synthwave-blues': '#002335',
    'synthwave-epic': '#262335',
  }
  for (const [id, bg] of Object.entries(expectedBg)) assert.equal(themes.get(id).tokens['--dsw-alias-bg-base'], bg, id)
  const fm = themes.get('synthwave-fluoromachine').tokens
  assert.equal(fm['--dsw-alias-brand-primary'], '#8a2dc0')
  assert.equal(fm['--shiki-token-keyword'], '#f92aad')
  assert.equal(fm['--shiki-token-function'], '#36f9f6')
  assert.equal(fm['--shiki-token-string'], '#b57bff')
  const ov = themes.get('synthwave-synthwave84').tokens
  assert.equal(ov['--dsw-alias-brand-primary'], '#614d85')
  assert.equal(ov['--shiki-token-keyword'], '#fede5d')
  assert.equal(ov['--shiki-token-string'], '#ff8b39')
  assert.equal(ov['--shiki-token-function'], '#36f9f6')
  const bl = themes.get('synthwave-blues').tokens
  assert.equal(bl['--dsw-alias-brand-primary'], '#004d85')
  assert.equal(bl['--shiki-token-parameter'], '#7ed0ff')
  assert.equal(bl['--dsw-specific-sidebar-fill'], '#001b2f')
  const ep = themes.get('synthwave-epic').tokens
  assert.equal(ep['--dsw-alias-brand-primary'], '#8a2dc0')
  assert.equal(ep['--shiki-token-keyword'], '#f92aad')
  assert.equal(ep['--dsw-alias-bg-base'], '#262335')
  const g1 = themes.get('synthwave-fluoromachine-glow').tokens
  assert.equal(g1['--dsw-alias-brand-primary'], '#fc199a')
  assert.equal(g1['--dsw-alias-label-primary-foreground'], '#12061f')
  assert.equal(g1['--dsw-alias-label-on-color'], '#12061f')
  const g2 = themes.get('synthwave-synthwave84-glow').tokens
  assert.equal(g2['--dsw-alias-brand-primary'], '#ff7edb')
  assert.equal(g2['--dsw-alias-label-primary-foreground'], '#160a24')
  assert.equal(g2['--dsw-alias-label-on-color'], '#160a24')
  return 'backgrounds, accents, syntax highlights and glow ink verified per theme'
})

check('readability floors: text and control pairs across all six themes', () => {
  const floors = [
    ['--dsw-alias-label-primary', ['--dsw-alias-bg-base', '--dsw-alias-bg-layer-1', '--dsw-alias-bg-layer-2', '--dsw-alias-bg-layer-3', '--dsw-alias-bg-overlay', '--dsw-specific-sidebar-fill'], 4.5],
    ['--dsw-alias-label-secondary', ['--dsw-alias-bg-base', '--dsw-alias-bg-layer-1', '--dsw-alias-bg-layer-2', '--dsw-specific-sidebar-fill'], 4.5],
    ['--dsw-alias-label-tertiary', ['--dsw-alias-bg-base', '--dsw-alias-bg-layer-1', '--dsw-alias-bg-layer-2', '--dsw-specific-sidebar-fill'], 3.5],
    ['--dsw-alias-label-caption', ['--dsw-alias-bg-base'], 2.5],
    ['--dsw-alias-label-primary-foreground', ['--dsw-alias-button-primary-fill'], 4.5],
    ['--dsw-alias-label-primary-inverted', ['--dsw-alias-button-contrast-fill'], 4.5],
    ['--dsw-alias-label-on-color', ['--dsw-alias-button-info-fill'], 3.0],
    ['--dsw-alias-toast-label', ['--dsw-alias-toast-bg'], 4.5],
    ['--dsw-alias-toast-action', ['--dsw-alias-toast-bg'], 4.5],
    ['--dsw-alias-tooltip-label', ['--dsw-alias-tooltip-bg'], 4.5],
    ['--dsw-alias-hovercard-label-primary', ['--dsw-alias-hovercard-bg'], 4.5],
    ['--dsw-alias-hovercard-label-secondary', ['--dsw-alias-hovercard-bg'], 4.5],
    ['--dsw-alias-hovercard-label-tertiary', ['--dsw-alias-hovercard-bg'], 3.5],
    ['--dsw-alias-hovercard-state-done', ['--dsw-alias-hovercard-bg'], 3.0],
    ['--dsw-alias-hovercard-state-error', ['--dsw-alias-hovercard-bg'], 3.0],
    ['--dsw-alias-state-business-primary', ['--dsw-alias-state-business-tertiary', '--dsw-alias-bg-layer-1', '--dsw-alias-bg-base'], 4.5],
    ['--dsw-alias-state-warn-label', ['--dsw-alias-state-warn-tertiary', '--dsw-alias-bg-base', '--dsw-alias-bg-layer-1'], 4.5],
    ['--dsw-alias-label-document-preview', ['--dsw-alias-bg-document-preview'], 4.5],
    ['--shiki-foreground', ['--dsw-alias-markdown-code-block'], 4.5],
  ]
  const minima = {}
  let pairs = 0
  for (const theme of synthwaveThemes().values()) {
    for (const [fgName, bgNames, min] of floors) {
      for (const bgName of bgNames) {
        const ratio = contrast(theme.tokens[fgName], theme.tokens[bgName])
        const key = `${fgName} on ${bgName}`
        minima[key] = Math.min(minima[key] ?? Infinity, ratio)
        pairs++
        assert.ok(ratio >= min, `${theme.id}: ${key} = ${ratio.toFixed(2)} < ${min}`)
      }
    }
  }
  const lowest = Object.entries(minima).sort((a, b) => a[1] - b[1]).slice(0, 2)
    .map(([k, v]) => `${k.split(' on ')[0].replace('--dsw-alias-', '')} ${v.toFixed(2)}`).join(', ')
  return `${pairs} pair checks pass; lowest: ${lowest}`
})

/* ---------------- coexistence with the Rainglow pack ---------------- */

check('coexistence with dsh-theme-rainglow: most recent pick owns the theme, adoption re-asserts only the owner', async () => {
  if (!fs.existsSync(rainglowClient)) return 'skipped: ../dsh-theme-rainglow/client.js not present'
  const storage = {}
  const form = makeForm({ preference: 'system' })
  const theme = makeTheme('system')
  const rainglow = mountPlugin({ file: rainglowClient, storage, form, theme, captured: {} })
  assert.equal(theme.state.preference, 'rainglow-heroku-light')
  assert.equal(storage['dsh.theme.family'], 'dsh-theme-rainglow')

  const synth = mountPlugin({ storage, form, theme, captured: {} })
  assert.equal(theme.state.preference, 'rainglow-heroku-light', 'fresh Synthwave pack stays passive while Rainglow owns the family')
  assert.equal(storage['dsh.theme.family'], 'dsh-theme-rainglow')
  assert.equal(storage['dsh.rainglow.selected'], 'rainglow-heroku-light', 'Rainglow saved choice is preserved')

  synth.captured.slot.options.inject().applyTheme('synthwave-fluoromachine')
  assert.equal(theme.state.preference, 'synthwave-fluoromachine', 'picking a Synthwave card claims the theme')
  assert.equal(storage['dsh.theme.family'], 'dsh-theme-synthwave')

  form.publish({ value: { preference: 'system', fontSize: 16 } })
  assert.equal(theme.state.preference, 'synthwave-fluoromachine', 'only the owner re-asserts after host adoption')
  await tick()

  rainglow.captured.slot.options.inject().applyTheme('rainglow-absent')
  assert.equal(theme.state.preference, 'rainglow-absent')
  assert.equal(storage['dsh.theme.family'], 'dsh-theme-rainglow')
  form.publish({ value: { preference: 'system', fontSize: 17 } })
  assert.equal(theme.state.preference, 'rainglow-absent', 'Rainglow owner re-asserts; passive Synthwave pack does not interfere')
  await tick()

  synth.captured.slot.options.inject().applyTheme('synthwave-synthwave84-glow')
  assert.equal(theme.state.preference, 'synthwave-synthwave84-glow')
  assert.equal(storage['dsh.theme.family'], 'dsh-theme-synthwave')
  assert.equal(synth.document.body.getAttribute('data-dsh-synthwave-glow'), 'synthwave84')
  form.publish({ value: { preference: 'system', fontSize: 18 } })
  assert.equal(theme.state.preference, 'synthwave-synthwave84-glow')
  assert.equal(synth.document.body.getAttribute('data-dsh-synthwave-glow'), 'synthwave84', 'glow layer restored after host adoption')
  await tick()

  synth.captured.slot.options.inject().applyPreference('light')
  await tick()
  assert.equal(theme.state.preference, 'light')
  assert.equal(storage['dsh.theme.family'], 'builtin')
  assert.equal(synth.document.body.hasAttribute('data-dsh-synthwave-glow'), false)
  form.publish({ value: { preference: 'light', fontSize: 19 } })
  await tick()
  assert.equal(theme.state.preference, 'light', 'built-in choice stays after both packs yield ownership')
  return 'raiglow owns → Synthwave passive → card click claims → raiglow pick reclaims → glow → built-in: hand-offs and adopt re-asserts verified'
})

/* ---------------- report ---------------- */

let failed = 0
for (const { name, fn } of checks) {
  try {
    const detail = await fn()
    console.log(`PASS  ${name}${detail ? ` — ${detail}` : ''}`)
  } catch (error) {
    failed++
    console.log(`FAIL  ${name} — ${error.message}`)
    if (process.env.DEBUG_TEST) console.log(error.stack)
  }
}
console.log(`\n${checks.length - failed}/${checks.length} checks passed`)
process.exit(failed === 0 ? 0 : 1)
