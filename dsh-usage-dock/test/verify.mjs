import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { spawnSync } from 'node:child_process'
import { fileURLToPath, pathToFileURL } from 'node:url'

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)))
const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'))
assert.equal(pkg.name, '@local/dsh-usage-dock')
assert.equal(pkg.dsh.bundle.patch, './cordis.patch.yml')
assert.ok(pkg.dsh.client)
assert.ok(fs.existsSync(path.join(root, pkg.dsh.bundle.patch)))
for (const target of ['./index.js', './client.js', './icon.svg', './docs/DETAIL.md']) {
  assert.ok(fs.existsSync(path.join(root, target)), target)
}
assert.ok(fs.statSync(path.join(root, 'icon.svg')).size < 256 * 1024)
for (const locale of ['zh', 'en']) {
  const meta = JSON.parse(fs.readFileSync(path.join(root, 'locale', locale + '.json'), 'utf8')).meta
  assert.ok(meta.title && meta.description)
  assert.ok(fs.existsSync(path.join(root, meta.detail)))
}
for (const file of ['index.js', 'client.js']) {
  const checked = spawnSync(process.execPath, ['--check', path.join(root, file)], { encoding: 'utf8' })
  assert.equal(checked.status, 0, checked.stderr)
}

const tempHome = fs.mkdtempSync(path.join(os.tmpdir(), 'usage-dock-verify-'))
const previousHome = process.env.DSH_HOME
process.env.DSH_HOME = tempHome
try {
  const ledgerDir = path.join(tempHome, 'storages', 'cost-meter')
  fs.mkdirSync(ledgerDir, { recursive: true })
  const now = new Date()
  const part = (n) => String(n).padStart(2, '0')
  const today = `${now.getFullYear()}-${part(now.getMonth() + 1)}-${part(now.getDate())}`
  fs.writeFileSync(path.join(ledgerDir, 'ledger.json'), JSON.stringify({
    version: 1,
    config: { peakHolidays: [] },
    days: {
      '2026-12-27': {
        input: 1000, output: 100, cacheRead: 10000, cacheWrite: 0,
        reasoning: 0, calls: 2, costCny: 0.5,
      },
      [today]: {
        input: 1000, output: 100, cacheRead: 10000, cacheWrite: 0,
        reasoning: 0, calls: 3, costCny: 1.25,
      },
    },
  }))

  const mod = await import(pathToFileURL(path.join(root, 'index.js')).href + '?test=' + Date.now())
  let listener
  let handler
  const cleanups = []
  const ctx = {
    effect(fn) {
      const cleanup = fn()
      if (typeof cleanup === 'function') cleanups.push(cleanup)
    },
    on(name, fn) {
      assert.equal(name, 'llm/stream')
      listener = fn
      return () => {}
    },
    webServer: {
      register(route) {
        assert.equal(route.path, '/dsh-usage-dock/state')
        handler = route.handler
        return () => {}
      },
    },
    get(name) {
      if (name !== 'deepseekAccount') return undefined
      return {
        getBalance: async () => ({
          status: 'ready',
          value: [{ currency: 'CNY', balance: '10.25' }],
          bonusWallets: [{ currency: 'CNY', balance: '1.25' }],
        }),
      }
    },
  }
  mod.apply(ctx, {})
  assert.ok(listener && handler)

  const stateFile = path.join(tempHome, 'storages', 'dsh-usage-dock', 'state.json')
  const seeded = JSON.parse(fs.readFileSync(stateFile, 'utf8'))
  assert.equal(seeded.importedFrom, 'cost-meter')
  assert.equal(seeded.days[today].costCny, 1.25)

  const next = () => (async function* () {
    yield { type: 'text-delta', text: 'x' }
    yield {
      type: 'usage',
      usage: {
        inputTokens: 1_000_000,
        outputTokens: 500_000,
        cacheReadTokens: 0,
        cacheWriteTokens: 0,
        reasoningTokens: 0,
      },
    }
    yield { type: 'finish', reason: { kind: 'stop' } }
  })()
  let chunks = 0
  for await (const chunk of listener({ model: 'deepseek-flash', provider: 'deepseek-official' }, next)) {
    chunks += 1
    assert.ok(chunk.type)
  }
  assert.equal(chunks, 3)

  let status = 0
  let body = ''
  await handler({ method: 'GET', url: '/dsh-usage-dock/state' }, {
    writeHead(value) { status = value },
    end(value) { body = value },
  })
  assert.equal(status, 200)
  const payload = JSON.parse(body)
  assert.equal(payload.ok, true)
  assert.equal(payload.balance.total, 11.5)
  assert.equal(payload.usage.today.calls, 4)
  assert.equal(payload.usage.today.totalTokens, 11100 + 1_500_000)
  assert.equal(payload.usage.total.calls, 6)
  assert.ok(payload.usage.today.costCny > 1.25)

  for (const cleanup of cleanups) cleanup?.()
  const persisted = JSON.parse(fs.readFileSync(stateFile, 'utf8'))
  assert.equal(persisted.days[today].calls, 4)
  console.log('verify OK: manifest, resources, history import, balance, usage stream, route and persistence')
} finally {
  if (previousHome === undefined) delete process.env.DSH_HOME
  else process.env.DSH_HOME = previousHome
  fs.rmSync(tempHome, { recursive: true, force: true })
}
