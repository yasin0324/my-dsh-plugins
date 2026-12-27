window.__ModuleLoader__.load({
  id: '@local/dsh-usage-dock',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const { useCallback, useEffect, useRef, useState } = React

    const NS = 'usageDock'
    const ROUTE = '/dsh-usage-dock/state'
    const MIN_EXPANDED_WIDTH = 1360
    const MIN_EXPANDED_HEIGHT = 840
    const TIGHT_QUERY = `(max-width:${MIN_EXPANDED_WIDTH - 1}px), (max-height:${MIN_EXPANDED_HEIGHT - 1}px)`
    const REQUIRED_CHAT_GUTTER = 348
    const EXPANDED_POLL_MS = 5000
    const COLLAPSED_POLL_MS = 20000

    const zh = {
      title: '用量与余额',
      balance: '可用余额',
      topUp: '充值',
      grant: '赠送',
      todaySpend: '今日消费（估算）',
      todayTokens: '今日 Token',
      totalSpend: '累计消费（估算）',
      totalTokens: '总 Token',
      calls: '次调用',
      todayLabel: '今日',
      allTimeLabel: '累计',
      peak: '峰时',
      offPeak: '谷时',
      refresh: '刷新余额与用量',
      collapse: '收起用量面板',
      expand: '展开用量与余额',
      region: '用量与余额面板',
      loading: '正在读取…',
      estimated: '本地估算',
      updated: '更新于',
      stale: '更新失败，显示上次数据',
      unavailable: '暂时无法读取用量和余额',
      balanceUnavailable: '余额不可用',
    }

    const en = {
      title: 'Usage & balance',
      balance: 'Available balance',
      topUp: 'Top-up',
      grant: 'Granted',
      todaySpend: "Today's spend (est.)",
      todayTokens: "Today's tokens",
      totalSpend: 'Total spend (est.)',
      totalTokens: 'Total tokens',
      calls: 'calls',
      todayLabel: 'Today',
      allTimeLabel: 'All time',
      peak: 'Peak',
      offPeak: 'Off-peak',
      refresh: 'Refresh balance and usage',
      collapse: 'Collapse usage panel',
      expand: 'Expand usage and balance',
      region: 'Usage and balance panel',
      loading: 'Loading…',
      estimated: 'Local estimate',
      updated: 'Updated',
      stale: 'Update failed; showing the last data',
      unavailable: 'Usage and balance are temporarily unavailable',
      balanceUnavailable: 'Balance unavailable',
    }

    function isTightNow() {
      return window.innerWidth < MIN_EXPANDED_WIDTH || window.innerHeight < MIN_EXPANDED_HEIGHT
    }

    function mainChatAside() {
      return (
        document.querySelector('[data-conversation-content]:not([data-conversation-variant="embedded"]) [data-chat-aside]')
        || document.querySelector('[data-chat-aside]')
      )
    }

    function mainConversationBody() {
      return (
        document.querySelector('[data-conversation-content]:not([data-conversation-variant="embedded"])')
        || document.querySelector('[data-conversation-content]')
      )
    }

    function isConversationHero() {
      return mainConversationBody()?.getAttribute('data-content-phase') === 'hero'
    }

    function measureChatGutter() {
      const aside = mainChatAside()
      if (!aside || typeof aside.getBoundingClientRect !== 'function') return null
      const style = window.getComputedStyle(aside)
      const length = (name) => {
        const value = Number.parseFloat(style.getPropertyValue(name))
        return Number.isFinite(value) ? value : null
      }
      const width = aside.getBoundingClientRect().width
      const endInset = length('--dsh-chat-end-inset') ?? 0
      let contentWidth = length('--dsh-chat-content-width')
      if (!(contentWidth > 0)) {
        const column = aside.parentElement?.querySelector('[data-chat-flow]')
        contentWidth = column ? column.getBoundingClientRect().width : null
      }
      if (!Number.isFinite(width) || !Number.isFinite(contentWidth) || contentWidth <= 0) return null
      // Mirrors ChatView's --dsh-chat-aside-gutter: end inset plus the
      // centering space on the right of the transcript column.
      const gutter = endInset + Math.max(0, (width - endInset - contentWidth) / 2)
      return {
        gutter,
        width,
        endInset,
        contentWidth,
      }
    }

    function useTightSpace(onTightChange) {
      const [tight, setTight] = useState(isTightNow)
      const callbackRef = useRef(onTightChange)
      callbackRef.current = onTightChange
      useEffect(() => {
        const media = window.matchMedia(TIGHT_QUERY)
        let previous = isTightNow()
        const update = () => {
          const next = isTightNow()
          if (next === previous) return
          previous = next
          callbackRef.current?.(next)
          setTight(next)
        }
        media.addEventListener?.('change', update)
        window.addEventListener('resize', update)
        return () => {
          media.removeEventListener?.('change', update)
          window.removeEventListener('resize', update)
        }
      }, [])
      return tight
    }

    function useChatGutter(onGutterChange) {
      const [state, setState] = useState(() => ({ roomy: true, hero: isConversationHero() }))
      const callbackRef = useRef(onGutterChange)
      callbackRef.current = onGutterChange
      useEffect(() => {
        let cancelled = false
        let frame = 0
        let lastRoomy = state.roomy
        let lastHero = state.hero
        let boundAside = null
        let boundBody = null
        const resize = typeof ResizeObserver === 'function' ? new ResizeObserver(schedule) : null
        const mutation = typeof MutationObserver === 'function' ? new MutationObserver(schedule) : null
        const phaseMutation = typeof MutationObserver === 'function' ? new MutationObserver(schedule) : null
        const bindNodes = () => {
          const aside = mainChatAside()
          const body = mainConversationBody()
          if (aside === boundAside && body === boundBody) return
          boundAside = aside
          boundBody = body
          resize?.disconnect()
          mutation?.disconnect()
          if (resize) {
            if (aside) resize.observe(aside)
            if (aside?.parentElement) resize.observe(aside.parentElement)
            const column = aside?.parentElement?.querySelector('[data-chat-flow]')
            if (column) resize.observe(column)
            if (body) resize.observe(body)
          }
          if (mutation && body) mutation.observe(body, {
            attributes: true,
            attributeFilter: ['style', 'class', 'data-content-phase', 'data-conversation-session'],
          })
        }
        function sync() {
          frame = 0
          bindNodes()
          const next = measureChatGutter()
          const nextRoomy = next ? next.gutter >= REQUIRED_CHAT_GUTTER - 0.5 : true
          const nextHero = isConversationHero()
          if (nextRoomy === lastRoomy && nextHero === lastHero) return
          const previousRoomy = lastRoomy
          const previousHero = lastHero
          lastRoomy = nextRoomy
          lastHero = nextHero
          if (cancelled) return
          if ((!nextRoomy && previousRoomy) || (nextHero && !previousHero)) {
            callbackRef.current?.(nextRoomy, nextHero)
          }
          setState({ roomy: nextRoomy, hero: nextHero })
        }
        function schedule() {
          if (!frame) frame = window.requestAnimationFrame(sync)
        }
        phaseMutation?.observe(document.body, {
          attributes: true,
          subtree: true,
          attributeFilter: ['data-content-phase', 'data-conversation-session'],
        })
        document.addEventListener('click', schedule, true)
        document.addEventListener('focusin', schedule, true)
        // The drag handles update --dsh-chat-user-width on every pointer move.
        // Reading once per animation frame catches the new layout before the
        // next paint, even when the browser has not notified a ResizeObserver.
        let pointerDown = false
        const onPointerDown = () => { pointerDown = true }
        const onPointerMove = () => { if (pointerDown) schedule() }
        const onPointerUp = () => { pointerDown = false; schedule() }
        window.addEventListener('pointerdown', onPointerDown, { passive: true })
        window.addEventListener('pointermove', onPointerMove, { passive: true })
        window.addEventListener('pointerup', onPointerUp, { passive: true })
        window.addEventListener('pointercancel', onPointerUp, { passive: true })
        window.addEventListener('resize', schedule)
        document.addEventListener('visibilitychange', schedule)
        // Session views can be remounted wholesale; this cheap fallback rebinds
        // to the new Chat nodes without polling the layout every frame.
        const fallback = window.setInterval(schedule, 250)
        schedule()
        return () => {
          cancelled = true
          if (frame) window.cancelAnimationFrame(frame)
          window.clearInterval(fallback)
          resize?.disconnect()
          mutation?.disconnect()
          phaseMutation?.disconnect()
          document.removeEventListener('click', schedule, true)
          document.removeEventListener('focusin', schedule, true)
          window.removeEventListener('pointerdown', onPointerDown)
          window.removeEventListener('pointermove', onPointerMove)
          window.removeEventListener('pointerup', onPointerUp)
          window.removeEventListener('pointercancel', onPointerUp)
          window.removeEventListener('resize', schedule)
          document.removeEventListener('visibilitychange', schedule)
        }
      }, [])
      return state
    }

    function compactTokens(value) {
      const n = Number.isFinite(Number(value)) ? Math.max(0, Number(value)) : 0
      if (n >= 1e9) return (n / 1e9).toFixed(1).replace(/\.0$/, '') + 'B'
      if (n >= 1e6) return (n / 1e6).toFixed(1).replace(/\.0$/, '') + 'M'
      if (n >= 1e3) return (n / 1e3).toFixed(1).replace(/\.0$/, '') + 'K'
      return String(Math.round(n))
    }

    function formatCount(value) {
      const n = Number.isFinite(Number(value)) ? Math.max(0, Number(value)) : 0
      try { return Math.round(n).toLocaleString('zh-CN') } catch { return String(Math.round(n)) }
    }

    function formatMoney(value, currency) {
      const n = Number(value)
      if (!Number.isFinite(n)) return '—'
      const symbol = currency === 'USD' ? '$' : '¥'
      return symbol + n.toLocaleString('zh-CN', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })
    }

    function formatClock(at) {
      const d = new Date(at)
      if (!Number.isFinite(d.getTime())) return '—'
      const pad = (n) => String(n).padStart(2, '0')
      return `${pad(d.getHours())}:${pad(d.getMinutes())}`
    }

    function BarChartIcon({ size = 16 }) {
      return h('svg', {
        width: size, height: size, viewBox: '0 0 24 24', fill: 'none',
        stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round',
        'aria-hidden': true,
      },
        h('path', { d: 'M5 19v-5M10 19V9M15 19V5M20 19v-8' }),
      )
    }

    function RefreshIcon({ size = 14 }) {
      return h('svg', {
        width: size, height: size, viewBox: '0 0 24 24', fill: 'none',
        stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round',
        'aria-hidden': true,
      },
        h('path', { d: 'M20 5v5h-5' }),
        h('path', { d: 'M19.1 10A8 8 0 1 0 20 13' }),
      )
    }

    function useUsage(expanded) {
      const [data, setData] = useState({ status: 'loading' })
      const [refreshing, setRefreshing] = useState(false)

      const load = useCallback(async (force) => {
        try {
          const response = await fetch(ROUTE + (force ? '?refresh=1' : ''), { cache: 'no-store' })
          const json = await response.json()
          if (!response.ok || !json || !json.ok) throw new Error('unavailable')
          setData({ ...json, status: 'ok', stale: false })
        } catch {
          setData((previous) => (
            previous.status === 'ok'
              ? { ...previous, stale: true }
              : { status: 'error' }
          ))
        }
      }, [])

      useEffect(() => {
        let cancelled = false
        let timer = null
        const interval = expanded ? EXPANDED_POLL_MS : COLLAPSED_POLL_MS
        const tick = async () => {
          if (cancelled) return
          await load(false)
          if (!cancelled) timer = setTimeout(tick, interval)
        }
        tick()
        return () => {
          cancelled = true
          if (timer) clearTimeout(timer)
        }
      }, [expanded, load])

      const refresh = useCallback(async () => {
        if (refreshing) return
        setRefreshing(true)
        try { await load(true) } finally { setRefreshing(false) }
      }, [load, refreshing])

      return { data, refreshing, refresh }
    }

    const CSS = `
.duh-card,.duh-fab{box-sizing:border-box;font-family:inherit;line-height:1.4}
.duh-card{
  position:fixed;right:16px;bottom:104px;z-index:2147483000;
  width:min(300px,calc(100vw - 32px));max-height:calc(100vh - 84px);
  overflow:auto;overscroll-behavior:contain;pointer-events:auto;
  border:1px solid var(--dsw-alias-border-l1);border-radius:var(--dsw-radius-lg,12px);
  background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);
  box-shadow:var(--dsw-elevation-panel,var(--dsw-shadow-lv2));
  animation:duh-enter 160ms cubic-bezier(.4,0,.2,1);
}
@keyframes duh-enter{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:none}}
.duh-head{display:flex;align-items:center;gap:8px;min-height:40px;padding:7px 8px 7px 13px;border-bottom:1px solid var(--dsw-alias-border-l1)}
.duh-title{display:flex;align-items:center;gap:7px;min-width:0;font-size:13px;font-weight:600;letter-spacing:.01em;color:var(--dsw-alias-label-primary)}
.duh-title-icon{display:inline-flex;color:var(--dsw-alias-label-secondary)}
.duh-dot{width:7px;height:7px;border-radius:50%;background:var(--dsw-alias-label-tertiary);flex:none}
.duh-dot.is-ok{background:var(--dsw-alias-state-success-primary)}
.duh-dot.is-error{background:var(--dsw-alias-state-error-primary)}
.duh-phase{display:inline-flex;align-items:center;gap:5px;margin-left:2px;padding:3px 7px;border-radius:999px;background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-secondary);font-size:11px;line-height:1;font-weight:500;white-space:nowrap}
.duh-phase::before{content:"";width:5px;height:5px;border-radius:50%;background:var(--dsw-alias-state-success-primary);flex:none}
.duh-phase.is-peak{color:var(--dsw-alias-label-primary)}
.duh-phase.is-peak::before{background:var(--dsw-alias-state-warn-primary)}
.duh-grow{flex:1 1 auto}
.duh-iconbtn{appearance:none;flex:none;display:inline-flex;align-items:center;justify-content:center;width:26px;height:26px;padding:0;border:0;border-radius:7px;background:transparent;color:var(--dsw-alias-label-secondary);cursor:pointer}
.duh-iconbtn:hover{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary)}
.duh-iconbtn:active{background:var(--dsw-alias-interactive-bg-active)}
.duh-iconbtn[disabled]{opacity:.5;cursor:default}
.duh-card button:focus-visible,.duh-fab:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:2px}
.duh-bal{padding:11px 14px 12px;display:flex;flex-direction:column;gap:3px}
.duh-bal-label{font-size:11.5px;color:var(--dsw-alias-label-secondary);font-weight:500}
.duh-bal-amount{font-size:28px;font-weight:650;line-height:1.12;letter-spacing:-.025em;font-variant-numeric:tabular-nums;color:var(--dsw-alias-label-primary);white-space:nowrap}
.duh-bal-sub{display:flex;align-items:center;gap:5px 12px;flex-wrap:wrap;font-size:11.5px;color:var(--dsw-alias-label-secondary);font-variant-numeric:tabular-nums}
.duh-bal-sub b{font-weight:600;color:var(--dsw-alias-label-primary)}
.duh-bal-error{margin-top:2px;font-size:11.5px;color:var(--dsw-alias-state-error-primary)}
.duh-sep{height:1px;margin:0 14px;background:var(--dsw-alias-border-l1)}
.duh-rows{padding:3px 14px 5px;display:flex;flex-direction:column}
.duh-row{display:flex;align-items:baseline;justify-content:space-between;gap:14px;min-height:30px;padding:5px 0}
.duh-row-label{font-size:12px;color:var(--dsw-alias-label-secondary);white-space:nowrap}
.duh-row-value{font-size:13px;font-weight:600;line-height:1.25;text-align:right;color:var(--dsw-alias-label-primary);font-variant-numeric:tabular-nums;white-space:nowrap}
.duh-foot{padding:3px 14px 11px;display:flex;flex-direction:column;gap:4px;font-size:11.5px;color:var(--dsw-alias-label-secondary);font-variant-numeric:tabular-nums}
.duh-calls{font-size:12px;font-weight:500;color:var(--dsw-alias-label-secondary)}
.duh-foot-error{color:var(--dsw-alias-state-error-primary)}
.duh-spin{animation:duh-spin .9s linear infinite}
@keyframes duh-spin{to{transform:rotate(360deg)}}
.duh-fab{
  appearance:none;position:fixed;right:16px;bottom:60px;z-index:2147483000;
  display:inline-flex;align-items:center;justify-content:center;
  width:34px;height:34px;padding:0;border-radius:999px;cursor:pointer;
  border:0;
  background:var(--dsw-alias-button-floating-fill,var(--dsw-alias-bg-layer-1));
  color:var(--dsw-alias-label-primary);
  box-shadow:var(--dsw-elevation-panel,var(--dsw-shadow-lv2));
  transition:background .15s ease,color .15s ease,transform .15s ease;
}
.duh-fab:hover{
  background:var(--dsw-alias-button-floating-hover,var(--dsw-alias-bg-layer-2));
  color:var(--dsw-alias-label-primary);
}
.duh-fab:active{transform:scale(.96)}
@media (prefers-reduced-motion:reduce){
  .duh-card{animation:none}
  .duh-spin{animation:none}
  .duh-fab{transition:none}
}
`

    function UsageDock({ t }) {
      const cardRef = useRef(null)
      const fabRef = useRef(null)
      const pendingFocusRef = useRef(null)
      const tight = useTightSpace((nextTight) => {
        if (nextTight) {
          const card = cardRef.current
          if (card && card.contains(document.activeElement)) pendingFocusRef.current = 'fab'
        }
      })
      const chatGutter = useChatGutter(() => {
        const card = cardRef.current
        if (card && card.contains(document.activeElement)) pendingFocusRef.current = 'fab'
      })
      const gutterRoomy = chatGutter.roomy
      const hero = chatGutter.hero
      const [wantsOpen, setWantsOpen] = useState(true)
      const [overrideTight, setOverrideTight] = useState(false)
      const autoCollapsed = tight || !gutterRoomy || hero
      useEffect(() => {
        if (!autoCollapsed) setOverrideTight(false)
      }, [autoCollapsed])

      const expanded = (wantsOpen && !autoCollapsed) || overrideTight
      const { data, refreshing, refresh } = useUsage(expanded)
      useEffect(() => {
        const pending = pendingFocusRef.current
        if (!pending) return
        pendingFocusRef.current = null
        if (pending === 'fab' && !expanded) fabRef.current?.focus()
      }, [expanded])
      const toggle = useCallback(() => {
        if (expanded) {
          setOverrideTight(false)
          setWantsOpen(false)
        } else {
          setWantsOpen(true)
          if (isTightNow() || !gutterRoomy || hero) setOverrideTight(true)
        }
      }, [expanded, gutterRoomy, hero])

      const status = data.status
      const usage = status === 'ok' ? data.usage : null
      const balance = status === 'ok' ? data.balance : null
      const today = usage?.today || null
      const total = usage?.total || null
      const hasBalance = !!(balance && balance.available)
      const balanceText = status === 'loading'
        ? '…'
        : hasBalance
          ? formatMoney(balance.total, balance.currency)
          : '—'
      const money = (value) => status === 'ok' ? formatMoney(value, 'CNY') : status === 'loading' ? '…' : '—'
      const tokens = (value) => status === 'ok' ? compactTokens(value) : status === 'loading' ? '…' : '—'
      const dotClass = status === 'ok' && !data.stale ? 'is-ok' : status === 'error' || data.stale ? 'is-error' : ''
      const isPeak = status === 'ok' && data.peak === true

      let footerText = t('loading')
      let footerError = false
      if (status === 'ok') {
        if (data.stale) {
          footerText = `${t('stale')} · ${t('updated')} ${formatClock(data.updatedAt)}`
          footerError = true
        } else {
          footerText = `${t('estimated')} · ${t('updated')} ${formatClock(data.updatedAt)}`
        }
      } else if (status === 'error') {
        footerText = t('unavailable')
        footerError = true
      }

      const callsLine = status === 'ok' && today && total
        ? `${t('todayLabel')} ${formatCount(today.calls)} ${t('calls')} · ${t('allTimeLabel')} ${formatCount(total.calls)} ${t('calls')}`
        : null

      return h(React.Fragment, null,
        h('style', { key: 'style' }, CSS),
        expanded ? h('section', {
          key: 'card',
          id: 'duh-usage-panel',
          className: 'duh-card',
          ref: cardRef,
          role: 'region',
          'aria-label': t('region'),
        },
          h('div', { className: 'duh-head' },
            h('div', { className: 'duh-title' },
              h('span', { className: 'duh-title-icon' }, h(BarChartIcon, { size: 15 })),
              h('span', { className: 'duh-dot ' + dotClass, 'aria-hidden': true }),
              h('span', null, t('title')),
            ),
            status === 'ok'
              ? h('span', { className: 'duh-phase' + (isPeak ? ' is-peak' : '') }, isPeak ? t('peak') : t('offPeak'))
              : null,
            h('span', { className: 'duh-grow' }),
            h('button', {
              type: 'button',
              className: 'duh-iconbtn',
              onClick: refresh,
              disabled: refreshing,
              'aria-busy': refreshing,
              'aria-label': t('refresh'),
              title: t('refresh'),
            }, h('span', { className: refreshing ? 'duh-spin' : '' }, h(RefreshIcon, { size: 14 }))),
          ),
          h('div', { className: 'duh-bal' },
            h('div', { className: 'duh-bal-label' }, t('balance')),
            h('div', { className: 'duh-bal-amount' }, balanceText),
            status === 'ok' && hasBalance
              ? h('div', { className: 'duh-bal-sub' },
                  h('span', null, t('topUp'), ' ', h('b', null, formatMoney(balance.toppedUp, balance.currency))),
                  h('span', null, t('grant'), ' ', h('b', null, formatMoney(balance.granted, balance.currency))),
                )
              : status === 'error' || (status === 'ok' && !hasBalance)
                ? h('div', { className: 'duh-bal-error' }, t('balanceUnavailable'))
                : h('div', { className: 'duh-bal-sub' }, t('loading')),
          ),
          h('div', { className: 'duh-sep' }),
          h('div', { className: 'duh-rows' },
            h('div', { className: 'duh-row' },
              h('span', { className: 'duh-row-label' }, t('todaySpend')),
              h('span', { className: 'duh-row-value' }, money(today?.costCny)),
            ),
            h('div', { className: 'duh-row' },
              h('span', { className: 'duh-row-label' }, t('todayTokens')),
              h('span', { className: 'duh-row-value', title: today ? `${formatCount(today.totalTokens)} tokens` : '' }, tokens(today?.totalTokens)),
            ),
            h('div', { className: 'duh-row' },
              h('span', { className: 'duh-row-label' }, t('totalSpend')),
              h('span', { className: 'duh-row-value' }, money(total?.costCny)),
            ),
            h('div', { className: 'duh-row' },
              h('span', { className: 'duh-row-label' }, t('totalTokens')),
              h('span', { className: 'duh-row-value', title: total ? `${formatCount(total.totalTokens)} tokens` : '' }, tokens(total?.totalTokens)),
            ),
          ),
          h('div', { className: 'duh-foot' },
            callsLine ? h('div', { className: 'duh-calls' }, callsLine) : null,
            h('div', { className: footerError ? 'duh-foot-error' : '' }, footerText),
          ),
        ) : null,
        h('button', {
          key: 'fab',
          type: 'button',
          className: 'duh-fab',
          ref: fabRef,
          onClick: toggle,
          'aria-label': expanded ? t('collapse') : t('expand'),
          'aria-expanded': expanded,
          'aria-controls': 'duh-usage-panel',
          title: (expanded ? t('collapse') : t('expand')) + (hasBalance ? ' · ' + balanceText : ''),
        }, h(BarChartIcon, { size: 16 })),
      )
    }

    return {
      inject: ['slots', 'locale'],
      apply(ctx) {
        ctx.effect(
          () => ctx.locale.register(NS, { zh, en }),
          'usage-dock: dictionaries',
        )
        const t = ctx.locale.bind(NS)
        ctx.slots.inject('shell.overlay', () => ctx.slots.register({
          name: 'shell.overlay',
          id: 'usage-dock',
          order: 1100,
          label: () => t('title'),
        }, function UsageDockSlot() {
          return h(UsageDock, { t })
        }))
      },
    }
  },
})
