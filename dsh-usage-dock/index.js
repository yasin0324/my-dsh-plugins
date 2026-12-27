/**
 * dsh-usage-dock — Host half.
 *
 * - Reads the signed-in DeepSeek wallet through DSH's deepseekAccount service.
 * - Records every billed model stream from llm/stream usage chunks.
 * - Imports the retained cost-meter ledger once, then keeps its own durable state.
 * - Exposes one same-origin GET route for the Client half.
 */
import { AsyncLocalStorage } from 'node:async_hooks'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

const ROUTE = '/dsh-usage-dock/state'
const STATE_VERSION = 1
const BALANCE_TTL_MS = 30_000
const BALANCE_RETRY_MS = 5_000
const DEFAULT_BALANCE_CURRENCY = 'CNY'

// Off-peak official prices in CNY per million tokens. Peak is exactly 2x.
const PRICES_CNY = {
  flash: {
    cacheRead: 0.02,
    cacheMiss: 1,
    cacheWrite: 0,
    output: 4,
  },
  pro: {
    cacheRead: 0.15,
    cacheMiss: 4.5,
    cacheWrite: 0,
    output: 13.5,
  },
}

// Fixed UTC+8 calendar days that are official holidays for the current
// pricing calendar. The ledger's configured entries are merged at load time.
const DEFAULT_HOLIDAYS = [
  '2026-01-01',
  '2026-01-02',
  '2026-01-03',
]

const llmStreamDepth = new AsyncLocalStorage()

function dshHome() {
  return process.env.DSH_HOME || path.join(os.homedir(), '.dsh')
}

function stateFile() {
  return path.join(dshHome(), 'storages', 'dsh-usage-dock', 'state.json')
}

function legacyLedgerFile() {
  return path.join(dshHome(), 'storages', 'cost-meter', 'ledger.json')
}

function finiteNumber(value) {
  const n = typeof value === 'number' ? value : Number(value)
  return Number.isFinite(n) ? n : 0
}

function nonNegative(value) {
  return Math.max(0, finiteNumber(value))
}

function priceFamily(model) {
  return /(^|[-_/])pro($|[-_/])|v4-pro/i.test(String(model || '')) ? 'pro' : 'flash'
}

function emptyDay() {
  return {
    input: 0,
    output: 0,
    cacheRead: 0,
    cacheWrite: 0,
    reasoning: 0,
    calls: 0,
    costCny: 0,
  }
}

function normalizeDay(raw) {
  const day = emptyDay()
  if (!raw || typeof raw !== 'object') return day
  for (const key of ['input', 'output', 'cacheRead', 'cacheWrite', 'reasoning', 'calls']) {
    day[key] = nonNegative(raw[key])
  }
  const cny = raw.costCny
  const fallback = typeof raw.cost === 'number' ? raw.cost : 0
  day.costCny = Number.isFinite(Number(cny))
    ? nonNegative(cny)
    : nonNegative(fallback)
  return day
}

function emptyState() {
  return {
    version: STATE_VERSION,
    days: {},
    importedFrom: null,
    importedAt: null,
  }
}

function normalizeState(raw) {
  const state = emptyState()
  if (!raw || typeof raw !== 'object') return state
  state.importedFrom = typeof raw.importedFrom === 'string' ? raw.importedFrom : null
  state.importedAt = Number.isFinite(Number(raw.importedAt)) ? Number(raw.importedAt) : null
  if (raw.days && typeof raw.days === 'object' && !Array.isArray(raw.days)) {
    for (const [date, day] of Object.entries(raw.days)) {
      if (/^\d{4}-\d{2}-\d{2}$/.test(date)) state.days[date] = normalizeDay(day)
    }
  }
  return state
}

function readJson(file) {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'))
  } catch {
    return null
  }
}

function writeState(state) {
  const file = stateFile()
  try {
    fs.mkdirSync(path.dirname(file), { recursive: true, mode: 0o700 })
    const temp = file + '.' + process.pid + '.tmp'
    fs.writeFileSync(temp, JSON.stringify(state, null, 2), { encoding: 'utf8', mode: 0o600 })
    fs.renameSync(temp, file)
  } catch (error) {
    console.warn('[dsh-usage-dock] state write failed:', error instanceof Error ? error.message : String(error))
  }
}

function holidaySetFromLedger(ledger) {
  const set = new Set(DEFAULT_HOLIDAYS)
  const list = ledger?.config?.peakHolidays
  if (Array.isArray(list)) {
    for (const item of list) {
      if (typeof item === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(item)) set.add(item)
    }
  }
  return set
}

function seedFromLegacyLedger() {
  const state = emptyState()
  const ledger = readJson(legacyLedgerFile())
  if (ledger?.days && typeof ledger.days === 'object') {
    let count = 0
    for (const [date, day] of Object.entries(ledger.days)) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) continue
      state.days[date] = normalizeDay(day)
      count += 1
    }
    if (count > 0) {
      state.importedFrom = 'cost-meter'
      state.importedAt = Date.now()
    }
  }
  return { state, ledger, imported: state.importedFrom === 'cost-meter' }
}

export const inject = ['webServer']

export function apply(ctx) {
  let state
  const existing = readJson(stateFile())
  let legacyLedger = null
  let imported = false
  if (existing?.version === STATE_VERSION) {
    state = normalizeState(existing)
  } else {
    const seeded = seedFromLegacyLedger()
    state = seeded.state
    legacyLedger = seeded.ledger
    imported = seeded.imported
    if (imported) {
      console.log(`[dsh-usage-dock] 已从旧 cost-meter 账本导入 ${Object.keys(state.days).length} 天历史`)
    }
  }
  if (!legacyLedger) legacyLedger = readJson(legacyLedgerFile())
  const holidays = holidaySetFromLedger(legacyLedger)

  let saveTimer = null
  function scheduleSave() {
    if (saveTimer) return
    saveTimer = setTimeout(() => {
      saveTimer = null
      writeState(state)
    }, 500)
    saveTimer.unref?.()
  }
  if (imported) writeState(state)

  function localDayKey(atMs = Date.now()) {
    const d = new Date(atMs)
    const part = (n) => String(n).padStart(2, '0')
    return `${d.getFullYear()}-${part(d.getMonth() + 1)}-${part(d.getDate())}`
  }

  function ensureDay(date) {
    let day = state.days[date]
    if (!day) {
      day = emptyDay()
      state.days[date] = day
    }
    return day
  }

  function isPeak(atMs = Date.now()) {
    // Beijing time is UTC+8 all year. Official peak windows are weekdays
    // 09:00–12:00 and 14:00–18:00, excluding public holidays.
    const d = new Date(atMs + 8 * 60 * 60 * 1000)
    const date = d.toISOString().slice(0, 10)
    if (holidays.has(date)) return false
    const weekday = d.getUTCDay()
    if (weekday === 0 || weekday === 6) return false
    const minutes = d.getUTCHours() * 60 + d.getUTCMinutes()
    return (minutes >= 9 * 60 && minutes < 12 * 60) || (minutes >= 14 * 60 && minutes < 18 * 60)
  }

  function estimateCostCny(usage, model, provider, atMs) {
    const providerName = String(provider || '')
    const modelName = String(model || '')
    if (!/deepseek/i.test(providerName) && !/deepseek/i.test(modelName)) return 0
    const prices = PRICES_CNY[priceFamily(modelName)]
    const multiplier = isPeak(atMs) ? 2 : 1
    const input = finiteNumber(usage?.inputTokens)
    const cacheRead = finiteNumber(usage?.cacheReadTokens)
    const cacheWrite = finiteNumber(usage?.cacheWriteTokens)
    const output = finiteNumber(usage?.outputTokens)
    return (
      (input * prices.cacheMiss
        + cacheRead * prices.cacheRead
        + cacheWrite * prices.cacheWrite
        + output * prices.output) / 1_000_000
    ) * multiplier
  }

  function recordUsage(usage, options, atMs) {
    if (!usage || typeof usage !== 'object') return
    const day = ensureDay(localDayKey(atMs))
    day.input += nonNegative(usage.inputTokens)
    day.output += nonNegative(usage.outputTokens)
    day.cacheRead += nonNegative(usage.cacheReadTokens)
    day.cacheWrite += nonNegative(usage.cacheWriteTokens)
    day.reasoning += nonNegative(usage.reasoningTokens)
    day.calls += 1
    day.costCny += estimateCostCny(usage, options?.model, options?.provider, atMs)
    scheduleSave()
  }

  function summaryOf(day) {
    const d = day || emptyDay()
    return {
      input: d.input,
      output: d.output,
      cacheRead: d.cacheRead,
      cacheWrite: d.cacheWrite,
      reasoning: d.reasoning,
      calls: d.calls,
      costCny: d.costCny,
      totalTokens: d.input + d.output + d.cacheRead + d.cacheWrite,
    }
  }

  function usageSnapshot(now = Date.now()) {
    const todayDate = localDayKey(now)
    const total = emptyDay()
    for (const day of Object.values(state.days)) {
      total.input += day.input
      total.output += day.output
      total.cacheRead += day.cacheRead
      total.cacheWrite += day.cacheWrite
      total.reasoning += day.reasoning
      total.calls += day.calls
      total.costCny += day.costCny
    }
    return {
      currency: 'CNY',
      today: { date: todayDate, ...summaryOf(state.days[todayDate]) },
      total: summaryOf(total),
    }
  }

  // Nested wrapper adapters must not bill the same usage twice. This mirrors
  // the official cost-meter's outer-stream accounting rule.
  function onLlmStream(options, next) {
    const downstream = next()
    if (llmStreamDepth.getStore() !== undefined) return downstream
    const startedAtMs = Date.now()
    return (async function* usageDockStream() {
      let usage = null
      let completed = false
      const iterator = downstream[Symbol.asyncIterator]()
      try {
        for (;;) {
          const step = await llmStreamDepth.run(1, () => iterator.next())
          if (step.done) {
            completed = true
            break
          }
          const chunk = step.value
          if (chunk && chunk.type === 'usage' && chunk.usage) usage = chunk.usage
          yield chunk
        }
      } finally {
        if (!completed) {
          try { await iterator.return?.() } catch {}
        }
        if (usage) {
          try {
            recordUsage(usage, options, startedAtMs)
          } catch (error) {
            console.warn('[dsh-usage-dock] failed to record usage:', error instanceof Error ? error.message : String(error))
          }
        }
      }
    })()
  }

  // ── Balance: use the already signed-in DSH account, never another key store. ──
  let balanceCache = null
  let balanceAt = 0
  let balanceInflight = null

  function unavailableBalance(reason) {
    return { available: false, reason, currency: DEFAULT_BALANCE_CURRENCY }
  }

  function parseBalance(snapshot) {
    if (!snapshot) return unavailableBalance('signed-out')
    if (snapshot.status !== 'ready') return unavailableBalance('unavailable')

    const toppedUp = new Map()
    const granted = new Map()
    for (const wallet of Array.isArray(snapshot.value) ? snapshot.value : []) {
      const currency = typeof wallet?.currency === 'string' && wallet.currency ? wallet.currency : 'CNY'
      toppedUp.set(currency, (toppedUp.get(currency) || 0) + finiteNumber(wallet?.balance))
    }
    for (const wallet of Array.isArray(snapshot.bonusWallets) ? snapshot.bonusWallets : []) {
      const currency = typeof wallet?.currency === 'string' && wallet.currency ? wallet.currency : 'CNY'
      granted.set(currency, (granted.get(currency) || 0) + finiteNumber(wallet?.balance))
    }
    const currencies = new Set([...toppedUp.keys(), ...granted.keys()])
    if (currencies.size === 0) return unavailableBalance('empty-wallet')
    const currency = currencies.has('CNY') ? 'CNY' : [...currencies][0]
    const topped = toppedUp.get(currency) || 0
    const bonus = granted.get(currency) || 0
    const round = (n) => Math.round(n * 100) / 100
    return {
      available: true,
      currency,
      total: round(topped + bonus),
      toppedUp: round(topped),
      granted: round(bonus),
      updatedAt: Date.now(),
    }
  }

  async function fetchBalance(force = false) {
    const now = Date.now()
    const ttl = balanceCache?.available ? BALANCE_TTL_MS : BALANCE_RETRY_MS
    if (!force && balanceCache && now - balanceAt < ttl) return balanceCache
    if (!balanceInflight) {
      balanceInflight = (async () => {
        try {
          const account = ctx.get('deepseekAccount', false)
          if (!account || typeof account.getBalance !== 'function') {
            return unavailableBalance('no-account-service')
          }
          const snapshot = await account.getBalance({
            version: '0.1.0',
            locale: 'zh-CN',
            timezoneOffsetSeconds: -new Date().getTimezoneOffset() * 60,
          })
          return parseBalance(snapshot)
        } catch (error) {
          return unavailableBalance('error')
        }
      })().finally(() => {
        balanceInflight = null
      })
    }
    const result = await balanceInflight
    balanceCache = result
    balanceAt = Date.now()
    return result
  }

  function sendJson(res, status, body) {
    res.writeHead(status, {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
    })
    res.end(JSON.stringify(body))
  }

  ctx.effect(() => {
    const offStream = ctx.on('llm/stream', onLlmStream)
    return () => {
      try { offStream?.() } catch {}
      if (saveTimer) {
        clearTimeout(saveTimer)
        saveTimer = null
      }
      writeState(state)
    }
  }, 'usage-dock: bill streams and persist state')

  ctx.effect(() => {
    const offRoute = ctx.webServer.register({
      kind: 'exact',
      path: ROUTE,
      handler: async (req, res) => {
        if (req.method !== 'GET' && req.method !== 'HEAD') {
          res.writeHead(405, { allow: 'GET, HEAD' })
          res.end()
          return
        }
        try {
          const url = new URL(req.url || ROUTE, 'http://127.0.0.1')
          const forced = url.searchParams.get('refresh') === '1'
          const [balance] = await Promise.all([fetchBalance(forced)])
          sendJson(res, 200, {
            ok: true,
            balance,
            usage: usageSnapshot(),
            peak: isPeak(),
            updatedAt: Date.now(),
          })
        } catch (error) {
          sendJson(res, 200, {
            ok: false,
            error: 'unavailable',
          })
        }
      },
    })
    return () => { try { offRoute?.() } catch {} }
  }, 'usage-dock: state route')
}

// Pure exports used by the local regression checks.
export const __test = {
  finiteNumber,
  normalizeDay,
  normalizeState,
  priceFamily,
  PRICES_CNY,
}
