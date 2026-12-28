/**
 * Offline checks for the Rainglow theme collection bundle.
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
const source = JSON.parse(fs.readFileSync(path.join(root, 'themes.source.json'), 'utf8'))
const overrides = JSON.parse(fs.readFileSync(path.join(root, 'src/heroku-light.overrides.json'), 'utf8'))
const results = []
const checks = []
const check = (name, fn) => { checks.push({ name, fn }) }
const tick = () => new Promise((resolve) => setTimeout(resolve, 0))

const DSH_STYLES = process.env.DSH_INSTALL_DIR
  ? path.resolve(process.env.DSH_INSTALL_DIR, '../dsh-client-ui-theme/src/styles')
  : '/Applications/DeepSeek Harness.app/Contents/Resources/app/dsh/node_modules/@deepseek-ai/dsh-client-ui-theme/src/styles'

/** Load client.js in a sandbox and return its module registration. */
function loadBundle(storage = {}) {
  let registration
  const sandbox = {
    window: {
      __ModuleLoader__: { load(value) { registration = value } },
      localStorage: {
        getItem(key) { return Object.prototype.hasOwnProperty.call(storage, key) ? storage[key] : null },
        setItem(key, value) { storage[key] = String(value) },
      },
    },
    setTimeout,
    clearTimeout,
  }
  vm.runInNewContext(fs.readFileSync(path.join(root, 'client.js'), 'utf8'), sandbox, { filename: 'client.js' })
  assert.ok(registration, 'client.js did not call window.__ModuleLoader__.load')
  return { registration, storage }
}

/** Fake durable ui-theme settings scope (ConfigForm shape used by the plugin). */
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
    /** Run ThemeRuntime.adopt() listeners against the current snapshot. */
    adoptNow() { form.adopters.forEach((fn) => fn(form.snapshot)) },
    /** Publish a new host snapshot: ThemeRuntime.adopt() listeners run first, then configForms subscribers. */
    publish(patch, { adopt = true } = {}) {
      form.snapshot = { ...form.snapshot, ...patch, revision: form.snapshot.revision + 1 }
      if (adopt) form.adoptNow()
      form.subscribers.slice().forEach((fn) => fn())
    },
  }
  return form
}

function makeTheme(initial = 'system') {
  const state = { preference: initial, themes: [], listeners: [] }
  state.themes = [
    { id: 'light', colorScheme: 'light', tokens: {} },
    { id: 'dark', colorScheme: 'dark', tokens: {} },
  ]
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

/** Minimal React stand-in: builds an element tree and records hook state writes. */
function createFakeReact() {
  const react = {
    states: [], calls: [], index: 0, refIndex: 0, refs: [], effects: [], focused: 0,
    createElement(type, props) {
      const element = { type, props: props || {}, children: Array.prototype.slice.call(arguments, 2) }
      if (props && props.ref) props.ref.current = { focus() { react.focused++ } }
      return element
    },
    useState(initial) {
      const index = react.index++
      const value = index < react.states.length ? react.states[index] : (typeof initial === 'function' ? initial() : initial)
      return [value, function (next) { react.calls.push([index, next]) }]
    },
    useRef(initial) {
      const index = react.refIndex++
      if (!(index in react.refs)) react.refs[index] = { current: initial }
      return react.refs[index]
    },
    useEffect(fn, deps) { react.effects.push({ fn, deps }) },
  }
  return react
}

function collectElements(node, out) {
  if (node == null || typeof node === 'boolean') return
  if (Array.isArray(node)) { node.forEach((child) => collectElements(child, out)); return }
  if (typeof node !== 'object') return
  if (typeof node.type === 'string') out.push(node)
  if (node.children) collectElements(node.children, out)
}

/** Invoke the registered Settings row component with the fake React runtime. */
function renderRow(m, states, keepRefs = false) {
  const react = m.react
  react.states = states.slice()
  react.index = 0
  react.refIndex = 0
  if (!keepRefs) react.refs = []
  react.effects = []
  react.calls = []
  const injected = m.captured.slot.options.inject()
  const dict = m.ctx.locale.dictionaries['settings.rainglow'].zh
  const t = (key, params) => {
    let text = dict[key] ?? key
    if (params) text = text.replace(/\{(\w+)\}/g, (match, name) => (name in params ? String(params[name]) : match))
    return text
  }
  const props = Object.assign({ t, useTheme: (selector) => selector(m.theme.getTheme()) }, injected)
  const tree = m.captured.slot.Component(props)
  return { tree, react }
}

/**
 * Apply the plugin with a fake client context. The fake mirrors the real
 * ThemeRuntime.adopt ordering: when a host snapshot is published, adoption
 * resets a third-party preference to the durable built-in value BEFORE the
 * plugin's own configForms subscriber runs.
 */
function mount({ storage = {}, initial = 'system', theme, form, captured = {} } = {}) {
  const bundle = loadBundle(storage)
  const react = createFakeReact()
  const plugin = bundle.registration.factory((name) => {
    assert.equal(name, 'react')
    return react
  })
  assert.equal(bundle.registration.id, pkg.name)
  assert.ok(plugin.inject.includes('theme'))
  const durableForm = form ?? makeForm({ preference: initial })
  const themeService = theme ?? makeTheme(initial)
  durableForm.adopters.push((snap) => {
    if (snap.status !== 'ready' || !snap.value) return
    const durable = snap.value.preference
    if (typeof durable !== 'string') return
    const current = themeService.state.preference
    if (current !== durable) {
      themeService.state.preference = durable
      themeService.state.listeners.forEach((listener) => listener(themeService.getTheme()))
    }
  })
  let effectCleanups = []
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
      if (typeof cleanup === 'function') effectCleanups.push(cleanup)
      return () => {}
    },
    on(event, listener) {
      themeService.state.listeners.push(listener)
      return () => { themeService.state.listeners = themeService.state.listeners.filter((item) => item !== listener) }
    },
  }
  plugin.apply(ctx)
  return {
    bundle, plugin, react, theme: themeService, form: durableForm, ctx, captured, storage,
    cleanup() { for (const fn of effectCleanups.splice(0)) fn() },
  }
}

/* ---------------- manifest & resources ---------------- */

check('package manifest and display resources', () => {
  assert.equal(pkg.name, 'dsh-theme-rainglow')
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
  const icon = fs.statSync(path.join(root, 'icon.svg'))
  const preview = fs.statSync(path.join(root, 'docs/preview.svg'))
  assert.ok(icon.size < 256 * 1024 && preview.size < 1024 * 1024)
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

check('source corpus: 325 contributed Rainglow themes', () => {
  assert.equal(source.themes.length, 325)
  const ids = new Set(source.themes.map((item) => item.id))
  assert.equal(ids.size, 325, 'ids must be unique')
  const labels = new Set(source.themes.map((item) => item.label))
  assert.equal(labels.size, 325, 'labels must be unique')
  assert.equal(source.themes.filter((item) => item.scheme === 'light').length, 109)
  assert.equal(source.themes.filter((item) => item.scheme === 'dark').length, 216)
  assert.equal(source.themes.filter((item) => item.contrast).length, 107)
  assert.equal(ids.has('rainglow-goldfish-contrast'), false, 'uncontributed file must be excluded')
  const friction = source.themes.find((item) => item.id === 'rainglow-friction-light')
  assert.equal(friction.scheme, 'light', 'friction-light must be classified by background luminance')
  assert.equal(source.meta.extension, 'daylerees.rainglow')
  assert.equal(source.meta.version, '1.5.2')
  const ext = path.join(process.env.HOME || '', '.vscode/extensions/daylerees.rainglow-1.5.2/package.json')
  if (fs.existsSync(ext)) {
    const contributed = JSON.parse(fs.readFileSync(ext, 'utf8')).contributes.themes
    const extIds = new Set(contributed.map((entry) => `rainglow-${path.basename(entry.path, '.json')}`))
    assert.deepEqual([...ids].sort(), [...extIds].sort(), 'source ids must match the installed extension')
    return '325 themes (109 light / 216 dark, 107 contrast); matches installed extension 1.5.2'
  }
  return '325 themes (109 light / 216 dark, 107 contrast); installed extension not present, ids checked against themes.source.json only'
})

/* ---------------- lifecycle & persistence ---------------- */

check('apply registers all themes and activates Heroku Light by default', () => {
  const captured = {}
  const m = mount({ captured, form: makeForm({ preference: 'system' }) })
  const ours = m.theme.state.themes.filter((item) => item.id.startsWith('rainglow-'))
  assert.equal(ours.length, 325)
  assert.equal(m.theme.state.preference, 'rainglow-heroku-light')
  assert.equal(m.storage['dsh.rainglow.selected'], 'rainglow-heroku-light')
  assert.equal(m.storage['dsh.theme.family'], 'dsh-theme-rainglow')
  assert.ok(m.plugin.inject.includes('configForms'))
  assert.equal(captured.slot.key, 'settings.general.item')
  assert.equal(captured.slot.options.id, 'rainglow-themes')
  assert.equal(captured.slot.options.locale, 'settings.rainglow')
  assert.ok(m.ctx.locale.dictionaries['settings.rainglow'].zh.title)
  const injected = captured.slot.options.inject()
  assert.equal(typeof injected.applyTheme, 'function')
  assert.equal(typeof injected.applyPreference, 'function')
  return '325 registered, default rainglow-heroku-light, settings row registered'
})

check('first enable respects an explicit durable Appearance preference', () => {
  const m = mount({ form: makeForm({ preference: 'dark', user: { preference: 'dark' } }), initial: 'dark', captured: {} })
  assert.equal(m.theme.state.preference, 'dark', 'explicit durable dark must not be replaced by the default theme')
  assert.equal(m.storage['dsh.rainglow.selected'], 'dark')
  assert.equal(m.storage['dsh.theme.family'], 'builtin')
  return 'explicit user prefs are honoured; default only applies without one'
})

check('picker applies themes, persists them, and ignores unknown ids', async () => {
  const captured = {}
  const m = mount({ captured })
  const injected = captured.slot.options.inject()
  injected.applyTheme('rainglow-absent')
  assert.equal(m.theme.state.preference, 'rainglow-absent')
  assert.equal(m.storage['dsh.rainglow.selected'], 'rainglow-absent')
  assert.equal(m.storage['dsh.theme.family'], 'dsh-theme-rainglow')
  injected.applyTheme('rainglow-does-not-exist')
  assert.equal(m.theme.state.preference, 'rainglow-absent')
  injected.applyPreference('system')
  assert.equal(m.theme.state.preference, 'system')
  assert.equal(m.storage['dsh.rainglow.selected'], 'system')
  assert.equal(m.storage['dsh.theme.family'], 'builtin')
  await tick()
  injected.applyPreference('bogus')
  assert.equal(m.theme.state.preference, 'system')
  return 'applyTheme / applyPreference persist; invalid values are no-ops'
})

check('restart restores a saved Rainglow theme; saved built-in appearance is respected', () => {
  const first = mount({ captured: {} })
  first.captured.slot.options.inject().applyTheme('rainglow-absent-light')
  const saved = first.storage['dsh.rainglow.selected']
  const second = mount({ storage: { ...first.storage }, captured: {} })
  assert.equal(second.theme.state.preference, 'rainglow-absent-light')

  const third = mount({ storage: { 'dsh.rainglow.selected': 'dark' }, initial: 'dark', form: makeForm({ preference: 'dark' }), captured: {} })
  assert.equal(third.theme.state.preference, 'dark', 'saved built-in preference must not be overridden')
  return 'restores saved theme across mounts; respects saved light/dark/system'
})

check('host adoption during startup cannot overwrite the saved Rainglow theme', async () => {
  const form = makeForm({ status: 'loading' })
  const m = mount({ storage: { 'dsh.rainglow.selected': 'rainglow-absent-light' }, form, captured: {} })
  assert.equal(m.theme.state.preference, 'system', 'waits for the host section instead of racing adoption')
  form.publish({ status: 'ready', value: { preference: 'system', fontSize: 14 } })
  assert.equal(m.theme.state.preference, 'rainglow-absent-light', 'saved theme applied after the section becomes ready')
  assert.equal(m.storage['dsh.theme.family'], 'dsh-theme-rainglow')
  await tick()
  assert.equal(m.storage['dsh.rainglow.selected'], 'rainglow-absent-light')

  // A later settings refresh (e.g. font size) makes ThemeRuntime.adopt() reset the
  // third-party preference to the durable built-in; the plugin must put it back.
  form.publish({ value: { preference: 'system', fontSize: 16 } })
  assert.equal(m.theme.state.preference, 'rainglow-absent-light', 're-asserted synchronously after host adoption')
  await tick()
  assert.equal(m.theme.state.preference, 'rainglow-absent-light')
  assert.equal(m.storage['dsh.rainglow.selected'], 'rainglow-absent-light', 'built-in echo was not persisted over the choice')
  return 'adoption reverted → plugin re-asserts; saved id intact'
})

check('choosing a built-in appearance in Settings is remembered across reload', async () => {
  const captured = {}
  const m = mount({ captured })
  const injected = captured.slot.options.inject()
  injected.applyTheme('rainglow-heroku')
  m.theme.setTheme('light')
  await tick()
  assert.equal(m.storage['dsh.rainglow.selected'], 'light', 'genuine Appearance click persisted')
  assert.equal(m.storage['dsh.theme.family'], 'builtin')
  assert.equal(m.theme.state.preference, 'light')
  m.form.publish({ value: { preference: 'light', fontSize: 14 } })
  await tick()
  assert.equal(m.theme.state.preference, 'light')
  assert.equal(m.storage['dsh.rainglow.selected'], 'light')
  // Font-size changes after a built-in choice stay on the built-in theme.
  m.form.publish({ value: { preference: 'light', fontSize: 15 } })
  await tick()
  assert.equal(m.theme.state.preference, 'light')
  const again = mount({ storage: { ...m.storage }, form: makeForm({ preference: 'light' }), initial: 'light', captured: {} })
  assert.equal(again.theme.state.preference, 'light')
  return 'manual built-in choice persisted and survives host echoes'
})

check('disposal restores the previous preference without losing the saved Rainglow choice', () => {
  const captured = {}
  const m = mount({ initial: 'dark', form: makeForm({ preference: 'dark' }), captured })
  const injected = captured.slot.options.inject()
  injected.applyTheme('rainglow-heroku')
  m.cleanup()
  assert.equal(m.theme.state.preference, 'dark', 'previous preference restored on dispose')
  assert.equal(m.theme.state.themes.some((item) => item.id.startsWith('rainglow-')), false, 'themes unregistered on dispose')
  assert.equal(m.storage['dsh.rainglow.selected'], 'rainglow-heroku', 'saved Rainglow choice kept for re-enable')
  assert.equal(m.storage['dsh.theme.family'], 'builtin', 'ownership released on dispose (previous was a built-in preference)')
  assert.ok(Number(m.storage['dsh.theme.resume.rainglow']) > 0, 'resume stamp written for hot reload')
  assert.equal(m.theme.state.listeners.length, 0, 'theme listener removed')

  const reenabled = mount({ storage: { ...m.storage }, form: makeForm({ preference: 'dark' }), initial: 'dark', captured: {} })
  assert.equal(reenabled.theme.state.preference, 'rainglow-heroku', 'immediate re-enable / hot reload re-applies the saved Raiglow theme')
  assert.equal(reenabled.storage['dsh.theme.family'], 'dsh-theme-rainglow')
  assert.equal(reenabled.storage['dsh.theme.resume.rainglow'], '')

  const stale = { ...m.storage, 'dsh.theme.family': 'dsh-theme-synthwave', 'dsh.theme.resume.rainglow': String(Date.now() - 10000) }
  const passive = mount({ storage: stale, form: makeForm({ preference: 'system' }), captured: {} })
  assert.equal(passive.theme.state.preference, 'system', 'stale resume stamp must not reclaim ownership')
  assert.equal(stale['dsh.theme.family'], 'dsh-theme-synthwave')
  return 'dispose restores dark + releases ownership; resume window re-applies; stale stamp stays passive'
})

check('deferred adopt after a host ui-theme write (font change) does not surrender ownership', async () => {
  const captured = {}
  const m = mount({ captured, form: makeForm({ preference: 'system' }) })
  captured.slot.options.inject().applyTheme('rainglow-heroku')
  // Host snapshot arrives while ThemeRuntime has its own write pending: its adopt() is deferred.
  m.form.publish({ value: { preference: 'system', fontSize: 15 } }, { adopt: false })
  assert.equal(m.theme.state.preference, 'rainglow-heroku', 'theme still active while the host write is pending')
  // The write settles; ThemeRuntime.adopt() now resets to the durable built-in and emits theme/change with NO form notification.
  m.form.adoptNow()
  assert.equal(m.theme.state.preference, 'rainglow-heroku', 're-asserted after the deferred adopt')
  await tick()
  assert.equal(m.theme.state.preference, 'rainglow-heroku')
  assert.equal(m.storage['dsh.rainglow.selected'], 'rainglow-heroku', 'built-in echo was not persisted')
  assert.equal(m.storage['dsh.theme.family'], 'dsh-theme-rainglow', 'ownership was not surrendered')
  return 'pending write → deferred adopt reset → re-assert; saved & family intact'
})

check('dispose hands ownership to the other pack when the restored previous theme belongs to it', () => {
  const theme = makeTheme('system')
  theme.state.themes.push({ id: 'synthwave-blues', colorScheme: 'dark', tokens: {} })
  theme.state.preference = 'synthwave-blues'
  const storage = { 'dsh.rainglow.selected': 'rainglow-heroku-light', 'dsh.theme.family': 'dsh-theme-synthwave' }
  const captured = {}
  const m = mount({ theme, storage, form: makeForm({ preference: 'system' }), captured })
  assert.equal(m.theme.state.preference, 'synthwave-blues', 'passive while the other pack owns the theme')
  captured.slot.options.inject().applyTheme('rainglow-heroku')
  assert.equal(m.theme.state.preference, 'rainglow-heroku')
  assert.equal(storage['dsh.theme.family'], 'dsh-theme-rainglow')
  m.cleanup()
  assert.equal(m.theme.state.preference, 'synthwave-blues', 'previous other-pack theme restored')
  assert.equal(storage['dsh.theme.family'], 'dsh-theme-synthwave', 'ownership handed to the pack whose theme was restored')
  assert.ok(Number(storage['dsh.theme.resume.rainglow']) > 0)
  return 'restored other-pack theme → family handed back to dsh-theme-synthwave'
})

check('stays passive while another theme pack owns the active theme', async () => {
  const storage = { 'dsh.rainglow.selected': 'rainglow-heroku-light', 'dsh.theme.family': 'dsh-theme-synthwave' }
  const m = mount({ storage, form: makeForm({ preference: 'system' }), initial: 'system', captured: {} })
  assert.equal(m.theme.state.preference, 'system', 'non-owning pack must not steal the active theme')
  assert.equal(storage['dsh.theme.family'], 'dsh-theme-synthwave')
  m.form.publish({ value: { preference: 'system', fontSize: 16 } })
  await tick()
  assert.equal(m.theme.state.preference, 'system', 'non-owning pack must not re-assert after host adoption')
  const injected = m.captured.slot.options.inject()
  injected.applyTheme('rainglow-absent')
  assert.equal(m.theme.state.preference, 'rainglow-absent')
  assert.equal(storage['dsh.theme.family'], 'dsh-theme-rainglow')
  m.form.publish({ value: { preference: 'system', fontSize: 17 } })
  assert.equal(m.theme.state.preference, 'rainglow-absent', 'ownership taken back by an explicit pick')
  return 'other pack passive; picker reclaims ownership'
})

check('duplicate theme ids abort before any partial registration', () => {
  const theme = makeTheme('system')
  theme.register({ id: 'rainglow-absent', colorScheme: 'dark', tokens: {} })
  const before = theme.state.themes.length
  assert.throws(
    () => mount({ theme, form: makeForm({ preference: 'system' }), captured: {} }),
    /already registered by another plugin: rainglow-absent/,
  )
  assert.equal(theme.state.themes.length, before, 'no themes left registered after the conflict')
  assert.equal(theme.state.listeners.length, 0, 'no listeners attached after the conflict')
  return 'preflight conflict check, zero leaked registrations'
})

check('picker stays open after choosing; Esc closes and returns focus to the picker', () => {
  const m = mount({ captured: {} })
  const first = renderRow(m, [true, '', 'all'])
  const elements = []
  collectElements(first.tree, elements)
  const options = elements.filter((el) => el.type === 'button' && String(el.props.className || '').includes('rail-option'))
  assert.equal(options.length, 325, 'all 325 theme buttons render')
  const target = options.find((el) => el.props.key === 'rainglow-allure-light')
  assert.ok(target, 'Allure Light option is present')
  target.props.onClick()
  assert.equal(m.theme.state.preference, 'rainglow-allure-light')
  assert.equal(m.storage['dsh.rainglow.selected'], 'rainglow-allure-light')
  assert.equal(first.react.calls.some(([state]) => state === 0), false, 'choosing a theme must not close the panel')

  const builtin = elements.find((el) => el.type === 'button' && String(el.props.className || '').includes('rail-builtin-btn'))
  assert.ok(builtin)
  builtin.props.onClick()
  assert.equal(m.theme.state.preference, 'system')
  assert.equal(first.react.calls.some(([state]) => state === 0), false, 'built-in appearance buttons keep the panel open too')

  // Reopen state, press Escape: panel closes and focus returns to the picker button.
  const second = renderRow(m, [true, '', 'all'])
  const secondElements = []
  collectElements(second.tree, secondElements)
  const panel = secondElements.find((el) => el.props.id === 'dsh-rainglow-panel')
  assert.ok(panel && typeof panel.props.onKeyDown === 'function')
  let prevented = false
  let stopped = false
  panel.props.onKeyDown({ key: 'Escape', preventDefault() { prevented = true }, stopPropagation() { stopped = true } })
  assert.ok(prevented && stopped)
  assert.ok(second.react.calls.some(([state, value]) => state === 0 && value === false), 'Escape closes the panel')
  const third = renderRow(m, [false, '', 'all'], true)
  for (const effect of third.react.effects) effect.fn()
  assert.ok(third.react.focused >= 1, 'focus returned to the picker button after closing')
  return 'option click keeps panel open; Escape closes and restores focus'
})

/* ---------------- token invariants ---------------- */

function themeTokens() {
  const m = mount({ captured: {} })
  return new Map(m.theme.state.themes.filter((item) => item.id.startsWith('rainglow-')).map((item) => [item.id, item]))
}

function parseColor(value) {
  const match = /^#([0-9a-f]{6})([0-9a-f]{2})?$/i.exec(value)
  if (match) {
    const hex = match[1]
    return {
      r: parseInt(hex.slice(0, 2), 16),
      g: parseInt(hex.slice(2, 4), 16),
      b: parseInt(hex.slice(4, 6), 16),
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

check('all 325 themes have a complete 185-token map with well-formed values', () => {
  const themes = [...themeTokens().values()]
  const required = [
    ...(fs.existsSync(path.join(DSH_STYLES, 'design-platform.css'))
      ? [...new Set([...fs.readFileSync(path.join(DSH_STYLES, 'design-platform.css'), 'utf8')
        .matchAll(/(--dsw-alias-[a-z0-9-]+)\s*:/g)].map((match) => match[1]))]
      : []),
    ...(fs.existsSync(path.join(DSH_STYLES, 'shiki.css'))
      ? [...new Set([...fs.readFileSync(path.join(DSH_STYLES, 'shiki.css'), 'utf8').matchAll(/(--shiki-[a-z0-9-]+)\s*:/g)].map((match) => match[1]))]
      : []),
  ]
  let checkedKeys = 0
  for (const theme of themes) {
    const names = Object.keys(theme.tokens)
    assert.equal(names.length, 185, `${theme.id}: expected 185 tokens, got ${names.length}`)
    for (const name of names) {
      const value = theme.tokens[name]
      assert.equal(typeof value, 'string', `${theme.id} ${name}: not a string`)
      assert.ok(value.trim().length > 0, `${theme.id} ${name}: empty`)
      assert.ok(!/undefined|NaN|\[object/i.test(value), `${theme.id} ${name}: suspicious value ${value}`)
      assert.ok(name.startsWith('--'), `${theme.id}: bad token name ${name}`)
    }
    for (const name of required) assert.ok(name in theme.tokens, `${theme.id}: missing ${name}`)
    checkedKeys += names.length
    for (const name of ['--dsw-alias-bg-base', '--dsw-alias-label-primary', '--dsw-alias-brand-primary', '--dsw-alias-border-l3']) {
      assert.ok(parseColor(theme.tokens[name]), `${theme.id} ${name}: not a solid color (${theme.tokens[name]})`)
    }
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
  }
  assert.equal(themes.length, 325)
  return `${themes.length} themes × 185 tokens = ${checkedKeys}; ${required.length} required DSH tokens covered`
})

check('colorScheme matches the rendered background brightness', () => {
  for (const theme of themeTokens().values()) {
    const bg = theme.tokens['--dsw-alias-bg-base']
    const expected = luminance(bg) > 0.4 ? 'light' : 'dark'
    assert.equal(theme.colorScheme, expected, `${theme.id}: ${theme.colorScheme} on ${bg}`)
  }
  return '109 light / 216 dark, all consistent with background luminance'
})

check('Heroku Light keeps the hand-tuned override set (warn label darkened for 4.5:1)', () => {
  const themes = themeTokens()
  const heroku = themes.get('rainglow-heroku-light')
  const tuned = overrides['rainglow-heroku-light']
  assert.equal(Object.keys(tuned).length, 185)
  assert.deepEqual(JSON.parse(JSON.stringify(heroku.tokens)), tuned, 'registered tokens must equal the hand-tuned override')
  assert.equal(tuned['--dsw-alias-bg-base'], '#f7f7fc')
  assert.equal(tuned['--dsw-alias-brand-primary'], '#585480')
  assert.equal(tuned['--dsw-alias-state-warn-label'], '#966504')
  assert.equal(tuned['--shiki-token-function'], '#b0add3')
  return 'deep-equals the rainglow-heroku-light entry of src/heroku-light.overrides.json'
})

check('readability floors: text and control pairs across all 325 themes', () => {
  const floors = [
    ['--dsw-alias-label-primary', ['--dsw-alias-bg-base', '--dsw-alias-bg-layer-1', '--dsw-alias-bg-layer-2', '--dsw-alias-bg-layer-3', '--dsw-alias-bg-overlay', '--dsw-specific-sidebar-fill'], 4.5],
    ['--dsw-alias-label-secondary', ['--dsw-alias-bg-base', '--dsw-alias-bg-layer-1', '--dsw-alias-bg-layer-2', '--dsw-specific-sidebar-fill'], 4.5],
    ['--dsw-alias-label-tertiary', ['--dsw-alias-bg-base', '--dsw-alias-bg-layer-1', '--dsw-alias-bg-layer-2', '--dsw-specific-sidebar-fill'], 3.5],
    ['--dsw-alias-label-caption', ['--dsw-alias-bg-base'], 2.4],
    ['--dsw-alias-label-primary-foreground', ['--dsw-alias-button-primary-fill'], 4.5],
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
  for (const theme of themeTokens().values()) {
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
    .map(([k, v]) => `${k.split(' on ')[0].replace('--dsw-alias-', '').replace('--shiki-', 'shiki-')} ${v.toFixed(2)}`).join(', ')
  return `${pairs} pair checks pass; lowest: ${lowest}`
})

check('syntax palette follows each theme\'s tokenColors', () => {
  const syntaxKeys = source.meta.syntaxKeys
  const idx = Object.fromEntries(syntaxKeys.map((key, i) => [key, i]))
  const themes = themeTokens()
  for (const item of source.themes) {
    const tokens = themes.get(item.id).tokens
    const syn = item.s
    assert.equal(tokens['--shiki-token-comment'], syn[idx.comment], `${item.id} comment`)
    assert.equal(tokens['--shiki-token-string'], syn[idx.string], `${item.id} string`)
    assert.equal(tokens['--shiki-token-keyword'], syn[idx.keyword], `${item.id} keyword`)
    assert.equal(tokens['--shiki-token-function'], syn[idx.function], `${item.id} function`)
    assert.equal(tokens['--shiki-token-constant'], syn[idx.constant], `${item.id} constant`)
    assert.equal(tokens['--shiki-token-parameter'], syn[idx.parameter], `${item.id} parameter`)
  }
  return 'comment/string/keyword/function/constant/parameter match source for all 325 themes'
})

/* ---------------- report ---------------- */

let failed = 0
for (const { name, fn } of checks) {
  try {
    const detail = await fn()
    results.push({ name, ok: true, detail })
  } catch (error) {
    results.push({ name, ok: false, detail: error.message })
  }
}
for (const result of results) {
  if (!result.ok) failed++
  console.log(`${result.ok ? 'PASS' : 'FAIL'}  ${result.name}${result.detail ? ` — ${result.detail}` : ''}`)
}
console.log(`\n${results.length - failed}/${results.length} checks passed`)
process.exit(failed === 0 ? 0 : 1)
