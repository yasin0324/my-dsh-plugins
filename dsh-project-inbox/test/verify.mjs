/**
 * Offline checks for the project inbox bundle.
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
const source = fs.readFileSync(path.join(root, 'client.js'), 'utf8')
const results = []
const check = (name, fn) => {
  try {
    const detail = fn()
    results.push({ name, ok: true, detail })
  } catch (error) {
    results.push({ name, ok: false, detail: error.message })
  }
}

function loadClient() {
  let registration
  const sandbox = {
    window: {
      __ModuleLoader__: { load(value) { registration = value } },
      localStorage: { getItem() { return null }, setItem() {} },
      setTimeout,
      clearTimeout,
      setInterval,
      clearInterval,
      addEventListener() {},
      removeEventListener() {},
    },
  }
  vm.runInNewContext(source, sandbox, { filename: 'client.js' })
  assert.ok(registration, 'client.js did not call window.__ModuleLoader__.load')
  return registration
}

function loadPlugin() {
  const registration = loadClient()
  const react = {
    createElement(...args) { return { args } },
    useState() { throw new Error('useState is only available during rendering') },
    useEffect() { throw new Error('useEffect is only available during rendering') },
    useMemo() { throw new Error('useMemo is only available during rendering') },
    useRef() { throw new Error('useRef is only available during rendering') },
  }
  const plugin = registration.factory((id) => {
    if (id === 'react') return react
    throw new Error(`unexpected runtime import: ${id}`)
  })
  return { registration, plugin }
}

check('package manifest and exports', () => {
  assert.equal(pkg.type, 'module')
  assert.equal(pkg.name, 'dsh-project-inbox')
  assert.equal(pkg.exports['.'], './index.js')
  assert.equal(pkg.exports['./client'], './client.js')
  assert.equal(pkg.exports['./package.json'], './package.json')
  assert.equal(pkg.exports['./icon'], './icon.svg')
  assert.equal(pkg.exports['./locale/*.json'], './locale/*.json')
  assert.equal(pkg.dsh.bundle.patch, './cordis.patch.yml')
  assert.equal(pkg.dsh.client.platform, 'web')
  assert.equal(pkg.dsh.client.immediately, true)
  for (const dep of [
    '@deepseek-ai/dsh-client-ui-workspace',
    '@deepseek-ai/dsh-client-ui-session-status',
    '@deepseek-ai/dsh-client-ui-sidebar',
  ]) assert.ok(pkg.dsh.client.inject.includes(dep), `missing client inject ${dep}`)
  assert.equal(pkg.engines.dsh, '^0.4.0-rc.1')
  for (const file of ['index.js', 'client.js', 'cordis.patch.yml', 'icon.svg', 'locale/en.json', 'locale/zh.json', 'README.md', 'LICENSE']) {
    assert.ok(fs.existsSync(path.join(root, file)), `missing ${file}`)
  }
  return 'manifest, exports and required files ok'
})

check('patch inserts one unique plugin row', () => {
  const patch = fs.readFileSync(path.join(root, 'cordis.patch.yml'), 'utf8')
  assert.match(patch, /- insert:\n\s+- id: project-inbox\n\s+name: dsh-project-inbox/)
  assert.equal((patch.match(/- id:/g) || []).length, 1)
  return 'project-inbox → dsh-project-inbox'
})

check('client registers a shadowing workspace browser', () => {
  const { registration, plugin } = loadPlugin()
  assert.equal(registration.id, pkg.name)
  assert.equal(plugin.name, 'project-inbox')
  assert.deepEqual([...plugin.inject], ['slots', 'locale', 'uiWorkspace', 'workspaces', 'sessions'])
  let localeRegistration
  let injectedKey
  let registrationCall
  let effectLabel
  const ctx = {
    effect(fn, label) {
      effectLabel = label
      const dispose = fn()
      assert.equal(typeof dispose, 'function')
      return dispose
    },
    locale: {
      register(ns, dicts) {
        localeRegistration = { ns, dicts }
        return () => {}
      },
    },
    slots: {
      inject(key, callback) {
        injectedKey = key
        return callback()
      },
      register(options, component) {
        registrationCall = { options, component }
        return () => {}
      },
    },
    uiWorkspace: {
      openSession() {}, archiveSession: async () => {}, unarchiveSession: async () => {},
      pinSession: async () => {}, unpinSession: async () => {}, pickDirectory: async () => null,
      openWorkspace: async () => {}, startSession() {}, editProject() {},
    },
    workspaces: { create: async () => ({}) },
    sessions: { searchStream() {} },
  }
  plugin.apply(ctx)
  assert.equal(injectedKey, 'sidebar.workspaces')
  assert.equal(registrationCall.options.name, 'sidebar.workspaces')
  assert.equal(registrationCall.options.priority, -1)
  assert.equal(registrationCall.options.locale, 'projectInbox')
  assert.equal(typeof registrationCall.options.inject, 'function')
  assert.equal(typeof registrationCall.component, 'function')
  assert.ok(effectLabel.includes('project-inbox'))
  const injected = registrationCall.options.inject()
  for (const key of ['openSession', 'archiveSession', 'unarchiveSession', 'pinSession', 'unpinSession', 'pickDirectory', 'openWorkspace', 'startSession', 'editWorkspace', 'createWorkspace', 'searchSessions']) {
    assert.equal(typeof injected[key], 'function', `missing injected callback ${key}`)
  }
  assert.equal(localeRegistration.ns, 'projectInbox')
  return 'sidebar.workspaces at priority -1'
})

check('localized dictionaries and UI keys', () => {
  const { plugin } = loadPlugin()
  const { STRINGS } = plugin.__test
  assert.deepEqual(Object.keys(STRINGS.zh).sort(), Object.keys(STRINGS.en).sort())
  for (const lang of ['zh', 'en']) {
    for (const [key, value] of Object.entries(STRINGS[lang])) {
      assert.equal(typeof value, 'string')
      assert.ok(value.trim().length > 0, `${lang}.${key} is empty`)
    }
  }
  const used = new Set([...source.matchAll(/\bt\('([A-Za-z0-9.]+)'/g)].map((match) => match[1]))
  for (const key of [
    'noticePinned', 'noticeUnpinned', 'noticeSettled', 'noticeUnsettled', 'noticeSnoozed',
    'noticeWoken', 'noticeArchived', 'noticeUnarchived', 'noticeArchiveFailed',
    'expandProject', 'collapseProject',
  ]) used.add(key)
  const missing = [...used].filter((key) => !(key in STRINGS.zh))
  assert.deepEqual(missing, [], `missing translation keys: ${missing.join(', ')}`)
  return `${Object.keys(STRINGS.zh).length} keys in zh/en, ${used.size} used`
})

check('state normalization is defensive', () => {
  const { plugin } = loadPlugin()
  const { emptyStore, normalizeStore } = plugin.__test
  assert.deepEqual(JSON.parse(JSON.stringify(normalizeStore(null))), JSON.parse(JSON.stringify(emptyStore())))
  const normalized = normalizeStore({
    v: 3,
    workspaces: ['w1', 'w1', '', 42],
    showArchived: true,
    collapsed: { settled: false, archived: false, 'project:w1': true, 'project:__ungrouped__': false, bogus: true },
    settled: {
      good: { at: 100, updatedAt: 50 },
      bad: { at: 'x', updatedAt: 50 },
      legacy: 123,
    },
    snoozed: {
      good: { until: 500, at: 100, updatedAt: 50, unread: true, running: true },
      bad: { until: Number.NaN, at: 100, updatedAt: 50 },
      legacy: 500,
    },
  })
  const clean = JSON.parse(JSON.stringify(normalized))
  assert.deepEqual(clean.workspaces, ['w1'])
  assert.equal(clean.showArchived, true)
  assert.equal(clean.collapsed.settled, false)
  assert.equal(clean.collapsed.archived, false)
  assert.equal(clean.collapsed['project:w1'], true)
  assert.equal(clean.collapsed['project:__ungrouped__'], false)
  assert.equal('bogus' in clean.collapsed, false)
  assert.deepEqual(clean.settled, { good: { at: 100, updatedAt: 50 } })
  assert.deepEqual(clean.snoozed, { good: { until: 500, at: 100, updatedAt: 50, unread: true, running: true } })
  const migrated = JSON.parse(JSON.stringify(normalizeStore({
    v: 1,
    collapsed: { settled: false },
    settled: { old: { at: 100, updatedAt: 50 } },
  })))
  assert.equal(migrated.v, 3)
  assert.equal(migrated.collapsed.settled, true, 'v1 → v2 migration collapses the new bottom shelf once')
  assert.equal(migrated.collapsed.snoozed, true, 'v1 → v3 migration collapses the new snoozed shelf once')
  assert.deepEqual(migrated.settled, { old: { at: 100, updatedAt: 50 } }, 'migration keeps settled metadata')
  const fromV2 = JSON.parse(JSON.stringify(normalizeStore({
    v: 2,
    collapsed: { settled: false, snoozed: false },
    snoozed: { nap: { until: 500, at: 100, updatedAt: 50 } },
  })))
  assert.equal(fromV2.collapsed.settled, false, 'v2 → v3 keeps the settled shelf preference')
  assert.equal(fromV2.collapsed.snoozed, true, 'v2 → v3 docks snoozed as a collapsed shelf once')
  assert.deepEqual(fromV2.snoozed, { nap: { until: 500, at: 100, updatedAt: 50, unread: false, running: false } }, 'migration keeps snoozed metadata')
  const bothOpen = normalizeStore({ v: 3, collapsed: { snoozed: false, settled: false } })
  assert.equal(bothOpen.collapsed.snoozed, false, 'both bottom shelves may be expanded together')
  assert.equal(bothOpen.collapsed.settled, false, 'their expansion preferences stay independent')
  return 'malformed entries are dropped'
})

check('section classification follows the inbox lifecycle', () => {
  const { plugin } = loadPlugin()
  const { classifySection } = plugin.__test
  const base = { archived: false, blank: false, pinned: false, snoozed: false, attention: false, running: false, settled: false }
  const cases = [
    [{ archived: true, pinned: true, snoozed: true }, 'archived'],
    [{ blank: true, attention: true }, 'active'],
    [{ pinned: true, snoozed: true, attention: true }, 'pinned'],
    [{ snoozed: true, settled: true }, 'snoozed'],
    [{ attention: true, running: true, settled: true }, 'active'],
    [{ running: true, settled: true }, 'working'],
    [{ settled: true }, 'settled'],
    [{}, 'active'],
  ]
  for (const [change, expected] of cases) {
    assert.equal(classifySection({ ...base, ...change }), expected, JSON.stringify(change))
  }
  return 'precedence archived > blank > pinned > snoozed > attention > working > settled > active'
})

check('view state handles settle, snooze and early wake semantics', () => {
  const { plugin } = loadPlugin()
  const { deriveViewState } = plugin.__test
  const base = {
    session: { id: 's', blank: false, updatedAt: 1000, running: false },
    status: {},
    pinned: false,
    archived: false,
    runningChildren: 0,
    settledEntry: null,
    snoozeEntry: null,
    now: 2000,
  }
  const derive = (patch) => deriveViewState({ ...base, ...patch })
  assert.equal(derive({}).section, 'active')
  assert.equal(derive({ pinned: true, status: { running: true } }).section, 'pinned')
  assert.equal(derive({ archived: true }).section, 'archived')
  assert.equal(derive({ status: { pendingInteraction: { kind: 'approval' } } }).tone, 'waiting')
  assert.equal(derive({ status: { pendingInteraction: { kind: 'approval' } } }).attentionRank, 0)
  assert.equal(derive({ status: { running: true } }).section, 'working')
  assert.equal(derive({ runningChildren: 2 }).section, 'working')
  const unread = derive({ status: { completionUnread: true } })
  assert.equal(unread.section, 'active')
  assert.equal(unread.tone, 'unread')
  assert.equal(unread.attentionRank, 2)
  assert.equal(unread.unreadBold, true)

  const settled = derive({ status: { completionUnread: true }, settledEntry: { at: 1500, updatedAt: 1000 } })
  assert.equal(settled.section, 'settled')
  assert.equal(settled.unreadBold, false)
  assert.equal(derive({ settledEntry: { at: 1500, updatedAt: 900 }, session: { ...base.session, updatedAt: 1300 } }).section, 'active', 'new activity after settle must reactivate')
  assert.equal(derive({ settledEntry: { at: 1500, updatedAt: 1000 }, status: { pendingInteraction: { kind: 'question' } } }).section, 'active')
  assert.equal(derive({ settledEntry: { at: 1500, updatedAt: 1000 }, runningChildren: 1 }).section, 'working')

  const snooze = { until: 3000, at: 1500, updatedAt: 1000, unread: false, running: false }
  assert.equal(derive({ snoozeEntry: snooze }).section, 'snoozed')
  assert.equal(derive({ snoozeEntry: { ...snooze, until: 1500 } }).section, 'active', 'expired snooze returns to active')
  assert.equal(derive({ snoozeEntry: snooze, status: { pendingInteraction: { kind: 'approval' } } }).section, 'active', 'pending interaction wakes snooze')
  assert.equal(derive({ snoozeEntry: snooze, session: { ...base.session, updatedAt: 1300 } }).section, 'active', 'new activity wakes snooze')
  assert.equal(derive({ snoozeEntry: snooze, status: { completionUnread: true } }).section, 'active', 'new unread result wakes snooze')
  assert.equal(derive({ snoozeEntry: { ...snooze, unread: true }, status: { completionUnread: true } }).section, 'snoozed', 'pre-existing unread does not wake snooze')
  assert.equal(derive({ snoozeEntry: snooze, status: { running: true } }).section, 'working', 'a new running turn after snooze wakes the row into Working')
  assert.equal(derive({ snoozeEntry: { ...snooze, running: true }, status: { running: true } }).section, 'snoozed', 'a run already in flight when snoozed stays snoozed')
  assert.equal(derive({ snoozeEntry: { ...snooze, running: true }, status: { running: false } }).section, 'snoozed', 'finishing the pre-existing run does not wake the row')
  assert.equal(derive({ snoozeEntry: snooze, session: { ...base.session, blank: true } }).section, 'active', 'blank drafts ignore snooze')
  return 'settle and snooze precedence, expiry, and early wake covered'
})

check('current row resolves through subagent and side origins', () => {
  const { plugin } = loadPlugin()
  const { getCurrentSessionId } = plugin.__test
  const list = {
    byId: {
      parent: { id: 'parent', origin: 'user', retainedBy: {} },
      mid: { id: 'mid', origin: 'side', parentId: 'parent', retainedBy: {} },
      child: { id: 'child', origin: 'subagent', parentId: 'mid', retainedBy: { mainView: 1 } },
    },
    ids: ['parent', 'mid', 'child'],
  }
  assert.equal(getCurrentSessionId(list), 'parent')
  const direct = { byId: { one: { id: 'one', origin: 'user', retainedBy: { mainView: 1 } } }, ids: ['one'] }
  assert.equal(getCurrentSessionId(direct), 'one')
  assert.equal(getCurrentSessionId({ byId: {}, ids: [] }), undefined)
  return 'mainView ancestry resolved'
})

check('tomorrow snooze lands at local 09:00', () => {
  const { plugin } = loadPlugin()
  const { tomorrowAtNine } = plugin.__test
  const now = new Date(2027, 0, 2, 15, 30, 0, 0).getTime()
  const expected = new Date(2027, 0, 3, 9, 0, 0, 0).getTime()
  assert.equal(tomorrowAtNine(now), expected)
  const late = new Date(2027, 6, 10, 23, 59, 0, 0).getTime()
  assert.equal(tomorrowAtNine(late), new Date(2027, 6, 11, 9, 0, 0, 0).getTime())
  return 'next local day at 09:00'
})

check('search input is bounded and strips NUL characters', () => {
  const { plugin } = loadPlugin()
  const { sanitizeQueryValue } = plugin.__test
  assert.equal(sanitizeQueryValue('a\0b'), 'ab')
  assert.equal(sanitizeQueryValue('x'.repeat(700)).length, 500)
  assert.equal(sanitizeQueryValue(null), '')
  return 'NUL removed, query capped at 500 code units'
})

check('project mode groups active sessions and collapses the settled shelf', () => {
  const { plugin } = loadPlugin()
  const { DEFAULT_COLLAPSED } = plugin.__test
  assert.equal(DEFAULT_COLLAPSED.settled, true)
  assert.equal(DEFAULT_COLLAPSED.snoozed, true)
  assert.match(source, /projectGroups\.map\(renderProjectGroup\)/, 'project folders should be rendered')
  assert.match(source, /project:' \+ (?:view\.workspace|workspace\.workspaceId)/, 'project groups should be keyed by workspace')
  assert.ok(source.includes("key.indexOf('project:') === 0"), 'project collapse state should persist')
  assert.equal(source.includes("renderSection('working'"), false, 'Working must not be a top-level shelf in project mode')
  assert.equal(source.includes("renderSection('active'"), false, 'Active must be rendered inside project folders')
  assert.equal(source.includes("renderSection('settled'"), false, 'Settled must leave the scrolling project list')
  assert.equal(source.includes("renderSection('snoozed'"), false, 'Snoozed must leave the scrolling project list')
  assert.match(source, /function renderSettledShelf\(\)/, 'Settled needs its own bottom dock')
  assert.match(source, /function renderSnoozedShelf\(\)/, 'Snoozed needs its own bottom dock')
  assert.match(source, /var settledShelf = dataReady && normalizedQuery === '' \? renderSettledShelf\(\) : null;/)
  assert.match(source, /var snoozedShelf = dataReady && normalizedQuery === '' \? renderSnoozedShelf\(\) : null;/)
  assert.ok(source.indexOf("key: 'snoozed-shelf'") < source.indexOf("key: 'settled-shelf'"), 'Snoozed shelf sits above the settled shelf in the tail of the list')
  assert.match(source, /scrollChildren\.push\(h\(\s*'div',\s*\{ key: 'scroll-tail', className: 'pi-scroll-tail' \},\s*snoozedShelf \? h\(React\.Fragment, \{ key: 'snoozed-shelf' \}, snoozedShelf\) : null,\s*settledShelf \? h\(React\.Fragment, \{ key: 'settled-shelf' \}, settledShelf\) : null,\s*\)\);/s, 'both shelves should be the tail of the same scrolling content list')
  assert.match(source, /\.pi-scroll-inner\s*\{[^}]*display:\s*flex;[^}]*flex-direction:\s*column;[^}]*min-height:\s*100%;/s, 'scroll content is a full-height flex column')
  assert.match(source, /\.pi-scroll-inner > \* \{ flex: none; \}/, 'scroll content children must keep their natural height')
  assert.match(source, /\.pi-scroll-tail\s*\{[^}]*margin-top:\s*auto;[^}]*display:\s*flex;[^}]*flex-direction:\s*column;[^}]*gap:\s*5px;/s, 'the shelf tail drops to the bottom only when the list is short')
  assert.equal(source.includes('.pi-footer-stack'), false, 'there should be no separate pinned dock that steals list height')
  assert.equal(source.includes('position: sticky;'), false, 'shelves should scroll as part of the single list, not stay pinned')
  assert.match(source, /function measureViewport\(\)/, 'the plugin should fit the visible sidebar viewport instead of overflowing the host scroller')
  assert.match(source, /scroller\.getBoundingClientRect\(\)\.bottom/, 'viewport measurement should use the nearest scroll container bottom')
  assert.match(source, /style: viewportHeight !== null/, 'the measured height should be applied to the plugin root')
  assert.equal(source.includes('function toggleShelf('), false, 'shelves should expand independently instead of acting as an accordion')
  assert.match(source, /toggleSection\('snoozed'\)/, 'the snoozed shelf toggles independently')
  assert.match(source, /toggleSection\('settled'\)/, 'the settled shelf toggles independently')
  assert.doesNotMatch(source, /\.pi-shelf-rows\s*\{[^}]*overflow-y:\s*auto;/s, 'individual shelves should not create nested scrollers')
  assert.match(source, /\.pi-bottom\s*\{[^}]*background:\s*var\(--dsw-specific-sidebar-fill\);/s, 'bottom shelf should blend with the sidebar surface')
  assert.match(source, /\.pi-bottom\s*\{[^}]*box-shadow:\s*none;/s, 'bottom shelf must not paint a dark blur over light themes')
  assert.match(source, /function measureMenuLayout\(/, 'menus should measure their room against the whole sidebar surface')
  assert.match(source, /var rootRect = rootEl\.getBoundingClientRect\(\)/, 'menu geometry must use the root container bounds')
  assert.match(source, /setMenuLayout\(measureMenuLayout\(event && event\.currentTarget, menuRoomFor\(view\)\)\)/, 'opening a row menu should measure its trigger row')
  assert.match(source, /var placement = spaceBelow >= wanted \|\| spaceBelow >= spaceAbove \? 'down' : 'up';/, 'menus should open below by default and flip up only when space is short')
  assert.match(source, /function menuRoomFor\(view\)/, 'each menu should reserve room for its own height rather than the tallest possible submenu')
  assert.match(source, /var hasSnoozeSubmenu = !view\.archived && !view\.pinned && !view\.pendingKind && view\.section !== 'snoozed'/, 'only rows that can open the time submenu need submenu room')
  assert.match(source, /if \(hasSnoozeSubmenu\) return 196;/, 'rows with a snooze submenu reserve room for the full submenu')
  assert.match(source, /if \(view\.section === 'snoozed'\) return 112;/, 'snoozed rows have a short three-item menu and should open below when it fits')
  assert.match(source, /var menuOverlay = openMenuView && menuLayout/, 'the active menu should render as a root-level overlay')
  assert.ok(source.indexOf('\n        menuOverlay,') > source.lastIndexOf('\n        noticeElement,'), 'the menu overlay must paint after the scroll list and notice')
  assert.equal(source.includes("menuOpen && !settings.deferMenu ? renderMenu"), false, 'row menus must not be trapped inside scrollable rows')
  assert.match(source, /\.pi-menu\s*\{[^}]*z-index:\s*50;/s, 'menu overlay must sit above the bottom shelves')
  assert.match(source, /\.pi-menu\s*\{[^}]*overflow-y:\s*auto;[^}]*overscroll-behavior:\s*contain;/s, 'a menu taller than the available room should scroll inside itself')
  assert.match(source, /onScroll: function \(\) \{\s*if \(openMenu !== null\) closeMenu\(\);\s*\},\s*\},\s*h\('div', \{ className: 'pi-scroll-inner' \}, scrollChildren\)\)/, 'scrolling the unified list should close the detached-looking menu')
  assert.match(source, /addEventListener\('pointerdown', onMenuOutsidePointerDown, true\)/, 'popover menus should dismiss when clicking outside')
  assert.match(source, /addEventListener\('keydown', onMenuEscape, true\)/, 'popover menus should dismiss on Escape from anywhere')
  return 'Pinned above, project folders in the scrolling middle, Snoozed and Settled as the tail of the same scrolling list'
})

check('theme-only CSS and no DOM ownership hacks', () => {
  const match = source.match(/var CSS = `([\s\S]*?)`;\n/)
  assert.ok(match, 'CSS block not found')
  const css = match[1]
  assert.doesNotMatch(css, /#[0-9a-f]{3,8}\b/i, 'literal hex color found')
  assert.doesNotMatch(css, /\b(?:rgb|rgba|hsl|hsla)\(/i, 'literal rgb/hsl color found')
  assert.match(css, /\.pi-status\s*\{[^}]*background:\s*var\(--dsw-alias-bg-layer-2\);[^}]*color:\s*var\(--dsw-alias-label-primary\);/s,
    'status pills must use neutral surface and primary text for contrast')
  assert.match(css, /\.pi-status-dot\s*\{[^}]*background:\s*var\(--pi-tone\);/s, 'status dot must carry the state tone')
  assert.match(css, /\.pi-menu\s*\{[^}]*position:\s*absolute;/s, 'row actions should be a compact popover menu')
  assert.match(css, /\.pi-quick\s*\{[^}]*opacity:\s*0;/s, 'quick settle action should stay out of the resting row')
  assert.match(css, /\.pi-title\s*\{[^}]*font-size:\s*12px;/s, 'row title should use the shared 12px row size')
  assert.match(css, /\.pi-time\s*\{[^}]*font-size:\s*12px;/s, 'row time should match the title size')
  assert.equal(css.includes('.pi-actions {'), false, 'old chip grid should be removed')
  assert.match(source, /iconName === 'check'|menuItem\(t\('settle'\)[^\n]*'check'/, 'the settle action should use the check icon')
  for (const forbidden of ['document.body', 'innerHTML', 'dangerouslySetInnerHTML', 'querySelector', 'appendChild']) {
    assert.equal(source.includes(forbidden), false, `forbidden host/DOM hook: ${forbidden}`)
  }
  const used = [...new Set([...css.matchAll(/var\((--dsw-[a-z0-9-]+)\)/g)].map((item) => item[1]))]
  assert.ok(used.length > 20, `expected theme tokens, got ${used.length}`)
  const base = process.env.DSH_INSTALL_DIR
    ? path.resolve(process.env.DSH_INSTALL_DIR, '../dsh-client-ui-theme/src/styles')
    : '/Applications/DeepSeek Harness.app/Contents/Resources/app/dsh/node_modules/@deepseek-ai/dsh-client-ui-theme/src/styles'
  const platform = fs.readFileSync(path.join(base, 'design-platform.css'), 'utf8')
  const declared = new Set([...platform.matchAll(/(--dsw-[a-z0-9-]+)\s*:/g)].map((item) => item[1]))
  const missing = used.filter((token) => !declared.has(token))
  assert.deepEqual(missing, [], `unknown theme tokens: ${missing.join(', ')}`)
  return `${used.length} tokens all declared by the installed theme`
})

check('display resources and bilingual metadata', () => {
  const icon = fs.readFileSync(path.join(root, 'icon.svg'), 'utf8')
  assert.ok(fs.statSync(path.join(root, 'icon.svg')).size < 256 * 1024)
  assert.match(icon, /^<svg[^>]*width="36"[^>]*height="36"[^>]*viewBox="0 0 36 36"/)
  assert.doesNotMatch(icon, /<script|<style|<image|foreignObject/i)
  for (const lang of ['en', 'zh']) {
    const meta = JSON.parse(fs.readFileSync(path.join(root, `locale/${lang}.json`), 'utf8')).meta
    assert.ok(meta.title && meta.description)
    if (meta.detail) {
      const detail = path.join(root, meta.detail)
      assert.ok(fs.existsSync(detail), `missing detail ${meta.detail}`)
      const lines = fs.readFileSync(detail, 'utf8').trim().split('\n')
      assert.equal(lines.length, 1)
      assert.match(lines[0], /^!\[[^\]]+\]\(preview\.svg\)$/)
      assert.ok(fs.existsSync(path.join(root, 'docs/preview.svg')))
    }
  }
  return 'icon + en/zh metadata ok'
})

let failed = 0
for (const result of results) {
  if (!result.ok) failed++
  console.log(`${result.ok ? 'PASS' : 'FAIL'}  ${result.name}${result.detail ? ` — ${result.detail}` : ''}`)
}
console.log(`\n${results.length - failed}/${results.length} checks passed`)
process.exit(failed === 0 ? 0 : 1)
