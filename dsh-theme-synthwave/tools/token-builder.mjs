/**
 * Curated Synthwave → DeepSeek Harness token builder (build-time only).
 * Turns a palette spec into the 180 DSH theme tokens; glow variants add four
 * neon shadow tokens and override accents/ink for a bright neon look.
 */

const colorCache = new Map()

function parseColor(input) {
  if (typeof input !== 'string') return null
  const key = input.trim()
  if (colorCache.has(key)) return colorCache.get(key)
  const match = /^#([0-9a-f]{3,8})$/i.exec(key)
  if (!match) return null
  const hex = match[1]
  let r, g, b, a = 1
  if (hex.length === 3) {
    r = parseInt(hex[0] + hex[0], 16); g = parseInt(hex[1] + hex[1], 16); b = parseInt(hex[2] + hex[2], 16)
  } else if (hex.length === 4) {
    r = parseInt(hex[0] + hex[0], 16); g = parseInt(hex[1] + hex[1], 16); b = parseInt(hex[2] + hex[2], 16); a = parseInt(hex[3] + hex[3], 16) / 255
  } else if (hex.length === 6) {
    r = parseInt(hex.slice(0, 2), 16); g = parseInt(hex.slice(2, 4), 16); b = parseInt(hex.slice(4, 6), 16)
  } else if (hex.length === 8) {
    r = parseInt(hex.slice(0, 2), 16); g = parseInt(hex.slice(2, 4), 16); b = parseInt(hex.slice(4, 6), 16); a = parseInt(hex.slice(6, 8), 16) / 255
  } else return null
  const parsed = { r, g, b, a }
  colorCache.set(key, parsed)
  return parsed
}

function toHex(c) {
  const part = (v) => {
    const n = Math.max(0, Math.min(255, Math.round(v)))
    return (n < 16 ? '0' : '') + n.toString(16)
  }
  return '#' + part(c.r) + part(c.g) + part(c.b)
}

function mix(from, to, weight) {
  const a = typeof from === 'string' ? parseColor(from) : from
  const b = typeof to === 'string' ? parseColor(to) : to
  if (!a || !b) return typeof from === 'string' ? from : to
  return toHex({ r: a.r + (b.r - a.r) * weight, g: a.g + (b.g - a.g) * weight, b: a.b + (b.b - a.b) * weight })
}

function alpha(color, opacity) {
  const c = typeof color === 'string' ? parseColor(color) : color
  if (!c) return String(color)
  return `rgba(${c.r}, ${c.g}, ${c.b}, ${Math.round(opacity * 1000) / 1000})`
}

function opaque(color, over) {
  const c = typeof color === 'string' ? parseColor(color) : color
  if (!c) return typeof over === 'string' ? over : color
  if (c.a >= 0.999) return toHex(c)
  const o = typeof over === 'string' ? parseColor(over) : over
  if (!o) return toHex(c)
  return toHex({ r: c.r * c.a + o.r * (1 - c.a), g: c.g * c.a + o.g * (1 - c.a), b: c.b * c.a + o.b * (1 - c.a) })
}

function luminance(color) {
  const c = typeof color === 'string' ? parseColor(color) : color
  if (!c) return 0.5
  const ch = [c.r / 255, c.g / 255, c.b / 255].map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
  return 0.2126 * ch[0] + 0.7152 * ch[1] + 0.0722 * ch[2]
}

export function contrast(a, b) {
  const la = luminance(a)
  const lb = luminance(b)
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05)
}

function ensureContrast(color, background, minimum) {
  const base = opaque(color, background)
  if (contrast(base, background) >= minimum) return base
  const toward = contrast('#ffffff', background) >= contrast('#000000', background) ? '#ffffff' : '#000000'
  let low = 0, high = 1, best = toward
  for (let i = 0; i < 18; i++) {
    const mid = (low + high) / 2
    const candidate = mix(base, toward, mid)
    if (contrast(candidate, background) >= minimum) { best = candidate; high = mid } else low = mid
  }
  return best
}

function ensureContrastOn(color, backgrounds, minimum) {
  const base = opaque(color, backgrounds[0])
  const meets = (candidate) => backgrounds.every((bg) => contrast(candidate, bg) >= minimum)
  if (meets(base)) return base
  let whiteScore = Infinity, blackScore = Infinity
  for (const bg of backgrounds) {
    whiteScore = Math.min(whiteScore, contrast('#ffffff', bg))
    blackScore = Math.min(blackScore, contrast('#000000', bg))
  }
  const toward = whiteScore >= blackScore ? '#ffffff' : '#000000'
  let low = 0, high = 1, best = toward
  for (let i = 0; i < 18; i++) {
    const mid = (low + high) / 2
    const candidate = mix(base, toward, mid)
    if (meets(candidate)) { best = candidate; high = mid } else low = mid
  }
  return best
}

function surfaceForWhite(surface, target) {
  let out = surface
  for (let i = 0; i < 80 && contrast('#ffffff', out) < target; i++) out = mix(out, '#050508', 0.10)
  return out
}

/** Build the base 180 DSH tokens for one curated Synthwave palette. */
export function makeTokens(p) {
  const BG = p.bg
  const FG = p.fg
  const WHITE = '#ffffff'

  const L1 = p.layer1 ?? mix(BG, FG, 0.055)
  const L2 = p.layer2 ?? mix(BG, FG, 0.10)
  const L3 = p.layer3 ?? mix(BG, FG, 0.14)
  const OV = p.overlay ?? mix(BG, FG, 0.20)
  const sidebarFill = p.sidebar
  const sidebarActive = p.sidebarActive ?? mix(sidebarFill, FG, 0.10)
  const sidebarActiveAccent = p.sidebarActiveAccent ?? p.neon
  const moduleBg = p.moduleBg ?? L2
  const multiSelect = p.multiSelect ?? mix(BG, p.neon, 0.10)
  const docPreview = p.docPreview ?? mix(BG, FG, 0.045)
  const skeleton = alpha(FG, 0.08)

  const B1 = mix(BG, FG, 0.10)
  const B2 = mix(BG, FG, 0.16)
  const B3 = mix(BG, FG, 0.22)
  const B4 = mix(BG, FG, 0.30)

  const textSurfaces = [BG, L1, L2, L3, OV, sidebarFill]
  const softSurfaces = [BG, L1, L2, sidebarFill]
  const textPrimary = ensureContrastOn(FG, textSurfaces, 4.5)
  const textSecondary = ensureContrastOn(mix(FG, BG, 0.20), softSurfaces, 4.5)
  const textTertiary = ensureContrastOn(mix(FG, BG, 0.34), softSurfaces, 3.5)
  const textCaption = ensureContrastOn(mix(FG, BG, 0.48), [BG, L1], 2.8)
  const textDimmed = mix(FG, BG, 0.72)
  const textPrimaryDimmed = mix(FG, BG, 0.10)
  const textPrimaryBluish = mix(FG, p.neon, 0.18)
  const previewLabel = ensureContrastOn(textSecondary, [docPreview, BG], 4.5)

  const accentStrong = p.accentStrong
  const onAccent = ensureContrast(p.onAccent ?? WHITE, accentStrong, 4.5)
  const accentHover = p.accentHover ?? mix(accentStrong, WHITE, 0.16)
  const infoFill = p.infoFill
  const infoHover = p.infoHover ?? mix(infoFill, WHITE, 0.16)

  const businessTertiary = mix(BG, p.neon, 0.16)
  const businessPrimary = ensureContrastOn(p.neon, [businessTertiary, L1, L2, BG], 4.5)
  const warnTertiary = mix(BG, p.warn, 0.16)
  const warnLabel = ensureContrastOn(p.warn, [warnTertiary, BG, L1, L2], 4.5)
  const toastAction = ensureContrast(mix(onAccent, accentStrong, 0.18), accentStrong, 4.5)

  const success = ensureContrastOn(p.success, [BG, L1, L2], 4.5)
  const successAlt = p.successAlt
  const error = ensureContrastOn(p.error, [BG, L1, L2], 4.5)
  const errorAlt = p.errorAlt
  const warn = ensureContrastOn(p.warn, [BG, L1, L2], 4.5)
  const warnAlt = p.warnAlt
  const done = ensureContrastOn(p.done, [BG, L1, L2], 4.5)
  const link = ensureContrastOn(p.link, [BG, L1, L2], 4.5)

  const inkSurface = surfaceForWhite(p.inkSurface ?? '#0d0718', 7.0)
  const inkPrimary = '#ffffff'
  const inkSecondary = ensureContrast(mix('#ffffff', p.neon, 0.22), inkSurface, 4.5)
  const inkTertiary = ensureContrast(mix('#ffffff', p.neon, 0.42), inkSurface, 3.5)
  const inkDone = ensureContrast(mix(done, WHITE, 0.35), inkSurface, 3.0)
  const inkError = ensureContrast(mix(errorAlt, WHITE, 0.15), inkSurface, 3.0)

  const codeBlock = p.codeBlock ?? mix(BG, FG, 0.04)
  const codeBanner = p.codeBanner ?? mix(BG, FG, 0.065)
  const codeInline = p.codeInline ?? mix(BG, FG, 0.075)

  const S = p.syntax

  const T = {}
  /* ---- Surfaces ---- */
  T['--dsw-alias-bg-base'] = BG
  T['--dsw-alias-bg-layer-1'] = L1
  T['--dsw-alias-bg-layer-2'] = L2
  T['--dsw-alias-bg-layer-3'] = L3
  T['--dsw-alias-bg-overlay'] = OV
  T['--dsw-alias-bg-module-platform'] = moduleBg
  T['--dsw-alias-bg-multi-select'] = multiSelect
  T['--dsw-alias-bg-document-preview'] = docPreview
  T['--dsw-alias-bg-document-selection'] = alpha(p.selection ?? p.neon, 0.30)
  T['--dsw-alias-bg-presentation-stage'] = '#000000'
  T['--dsw-alias-bg-skeleton'] = skeleton
  T['--dsw-alias-bg-mask-1'] = 'rgba(0, 0, 0, 0.5)'
  T['--dsw-alias-bg-mask-2'] = 'rgba(0, 0, 0, 0.2)'
  T['--dsw-alias-bg-mask-3'] = 'rgba(0, 0, 0, 0.48)'
  T['--dsw-alias-bg-mask-drop'] = alpha(L1, 0.78)
  T['--dsw-alias-bg-mask-photo'] = 'rgba(0, 0, 0, 0.88)'

  /* ---- Borders ---- */
  T['--dsw-alias-border-l1'] = B1
  T['--dsw-alias-border-l2'] = B2
  T['--dsw-alias-border-l2-darkmode-thin'] = B2
  T['--dsw-alias-border-l3'] = B3
  T['--dsw-alias-border-l4'] = B4
  T['--dsw-alias-border-selected'] = p.borderSelected ?? p.neon
  T['--dsw-alias-border-inverted'] = 'rgba(255, 255, 255, 0.06)'
  T['--dsw-alias-border-inverted2'] = 'rgba(255, 255, 255, 0.08)'

  /* ---- Brand and controls ---- */
  T['--dsw-alias-brand-primary'] = accentStrong
  T['--dsw-alias-brand-primary-invert'] = accentStrong
  T['--dsw-alias-brand-primary-new-colorprimary-new-color'] = p.neon
  T['--dsw-alias-brand-text'] = textPrimary
  T['--dsw-alias-appearance-selected-border'] = p.neon
  T['--dsw-alias-appearance-selected-fill'] = businessTertiary
  T['--dsw-alias-button-primary-fill'] = accentStrong
  T['--dsw-alias-button-primary-hover'] = accentHover
  T['--dsw-alias-button-primary-dimmed'] = mix(accentStrong, BG, 0.58)
  T['--dsw-alias-button-contrast-fill'] = accentStrong
  T['--dsw-alias-button-elevated-fill'] = L1
  T['--dsw-alias-button-floating-fill'] = L2
  T['--dsw-alias-button-floating-hover'] = L3
  T['--dsw-alias-button-ghost-active-border'] = p.neon
  T['--dsw-alias-button-ghost-active-fill'] = businessTertiary
  T['--dsw-alias-button-ghost-active-hover'] = mix(BG, p.neon, 0.26)
  T['--dsw-alias-button-info-fill'] = infoFill
  T['--dsw-alias-button-info-hover'] = infoHover
  T['--dsw-alias-button-tool-bar-fill'] = 'rgba(84, 85, 87, 0.5)'
  T['--dsw-alias-button-tool-bar-fill-invisible'] = 'rgba(31, 31, 31, 0.36)'
  T['--dsw-alias-button-tool-bar-hover'] = 'rgba(84, 85, 87, 0.6)'
  T['--dsw-alias-interactive-bg-hover'] = alpha(p.neon, 0.10)
  T['--dsw-alias-interactive-bg-active'] = alpha(p.neon, 0.16)
  T['--dsw-alias-interactive-bg-hover-accent'] = alpha(p.accentAlt ?? p.neon, 0.24)
  T['--dsw-alias-interactive-bg-hover-danger'] = alpha(errorAlt, 0.10)
  T['--dsw-alias-interactive-bg-hover-solid'] = mix(BG, FG, 0.08)
  T['--dsw-alias-switch-thumb'] = mix(FG, WHITE, 0.6)

  /* ---- Cards, charts and trajectory ---- */
  T['--dsw-alias-card-fill'] = L2
  T['--dsw-alias-card-fill-hover'] = L3
  T['--dsw-alias-card-tile-fill'] = 'rgba(255, 255, 255, 0.05)'
  T['--dsw-alias-chart-messages'] = businessPrimary
  T['--dsw-alias-chart-system'] = textTertiary
  T['--dsw-alias-chart-tools'] = accentStrong
  T['--dsw-alias-trajectory-accent'] = p.accentAlt ?? p.neon
  T['--dsw-alias-turn-trigger-bg'] = L2
  T['--dsw-alias-turn-trigger-bg-hover'] = alpha(p.neon, 0.10)

  /* ---- Diff ---- */
  T['--dsw-alias-code-diff-added'] = alpha(success, 0.14)
  T['--dsw-alias-code-diff-deleted'] = alpha(errorAlt, 0.12)
  T['--dsw-alias-file-diff-added-bg'] = mix(BG, success, 0.16)
  T['--dsw-alias-file-diff-added-gutter'] = mix(BG, success, 0.09)
  T['--dsw-alias-file-diff-added-marker'] = success
  T['--dsw-alias-file-diff-deleted-bg'] = mix(BG, errorAlt, 0.16)
  T['--dsw-alias-file-diff-deleted-gutter'] = mix(BG, errorAlt, 0.09)
  T['--dsw-alias-file-diff-deleted-marker'] = error

  /* ---- Dark ink surfaces ---- */
  T['--dsw-alias-hovercard-bg'] = inkSurface
  T['--dsw-alias-hovercard-label-primary'] = inkPrimary
  T['--dsw-alias-hovercard-label-secondary'] = inkSecondary
  T['--dsw-alias-hovercard-label-tertiary'] = inkTertiary
  T['--dsw-alias-hovercard-state-done'] = inkDone
  T['--dsw-alias-hovercard-state-error'] = inkError
  T['--dsw-alias-toast-bg'] = accentStrong
  T['--dsw-alias-toast-label'] = onAccent
  T['--dsw-alias-toast-action'] = toastAction
  T['--dsw-alias-tooltip-bg'] = inkSurface
  T['--dsw-alias-tooltip-key-bg'] = mix(inkSurface, WHITE, 0.18)
  T['--dsw-alias-tooltip-label'] = inkPrimary

  /* ---- Illustration ---- */
  T['--dsw-alias-illustration-background'] = mix(BG, FG, 0.03)
  T['--dsw-alias-illustration-backing'] = mix(BG, FG, 0.14)
  T['--dsw-alias-illustration-detail'] = mix(BG, FG, 0.26)
  T['--dsw-alias-illustration-surface'] = mix(BG, FG, 0.06)
  T['--dsw-alias-illustration-inset'] = mix(BG, FG, 0.06)
  T['--dsw-alias-illustration-shadow'] = mix(BG, FG, 0.06)

  /* ---- JSON tree ---- */
  T['--dsw-alias-json-tree-hover'] = alpha(FG, 0.045)
  T['--dsw-alias-json-tree-icon'] = textTertiary
  T['--dsw-alias-json-tree-keyword'] = S.keyword
  T['--dsw-alias-json-tree-number'] = S.number
  T['--dsw-alias-json-tree-property'] = S.parameter
  T['--dsw-alias-json-tree-punctuation'] = S.punctuation ?? textPrimary
  T['--dsw-alias-json-tree-string'] = S.string

  /* ---- Labels and links ---- */
  T['--dsw-alias-label-primary'] = textPrimary
  T['--dsw-alias-label-primary-bluish'] = textPrimaryBluish
  T['--dsw-alias-label-primary-dimmed'] = textPrimaryDimmed
  T['--dsw-alias-label-primary-foreground'] = onAccent
  T['--dsw-alias-label-primary-inverted'] = onAccent
  T['--dsw-alias-label-secondary'] = textSecondary
  T['--dsw-alias-label-tertiary'] = textTertiary
  T['--dsw-alias-label-caption'] = textCaption
  T['--dsw-alias-label-dimmed'] = textDimmed
  T['--dsw-alias-label-document-preview'] = previewLabel
  T['--dsw-alias-label-on-color'] = onAccent
  T['--dsw-alias-label-shimmer'] = alpha(FG, 0.3)
  T['--dsw-alias-label-deep-diving'] = businessPrimary
  T['--dsw-alias-label-deep-diving-shimmer'] = p.accentAlt ?? p.neon
  T['--dsw-alias-link'] = link

  /* ---- Markdown ---- */
  T['--dsw-alias-markdown-citation'] = mix(BG, p.neon, 0.10)
  T['--dsw-alias-markdown-code-block'] = codeBlock
  T['--dsw-alias-markdown-code-block-banner'] = codeBanner
  T['--dsw-alias-markdown-code-segment-selected'] = L1
  T['--dsw-alias-markdown-code-segment-unselected'] = codeBlock
  T['--dsw-alias-markdown-inline-code'] = codeInline
  T['--dsw-alias-markdown-placeholder'] = mix(BG, FG, 0.03)
  T['--dsw-alias-markdown-tag'] = codeInline

  /* ---- Menus and scrollbars ---- */
  T['--dsw-alias-menu-group-header-fill'] = alpha(L2, 0.94)
  T['--dsw-alias-menu-icon'] = textSecondary
  T['--dsw-alias-scrollbar-bg-l1'] = mix(BG, p.neon, 0.26)
  T['--dsw-alias-scrollbar-bg-l2'] = mix(BG, p.neon, 0.32)
  T['--dsw-alias-scrollbar-hover-l1'] = mix(BG, p.neon, 0.42)
  T['--dsw-alias-scrollbar-hover-l2'] = mix(BG, p.neon, 0.48)

  /* ---- States ---- */
  T['--dsw-alias-state-business-primary'] = businessPrimary
  T['--dsw-alias-state-business-tertiary'] = businessTertiary
  T['--dsw-alias-state-done-primary'] = done
  T['--dsw-alias-state-error-primary'] = error
  T['--dsw-alias-state-error-secondary'] = errorAlt
  T['--dsw-alias-state-idle-primary'] = mix(BG, FG, 0.20)
  T['--dsw-alias-state-success-primary'] = success
  T['--dsw-alias-state-success-secondary'] = successAlt
  T['--dsw-alias-state-success-tertiary'] = mix(BG, success, 0.16)
  T['--dsw-alias-state-warn-label'] = warnLabel
  T['--dsw-alias-state-warn-primary'] = warn
  T['--dsw-alias-state-warn-secondary'] = warnAlt
  T['--dsw-alias-state-warn-tertiary'] = warnTertiary

  /* ---- Aliases read by components without a stylesheet declaration ---- */
  T['--dsw-alias-bg-layer-4'] = L3
  T['--dsw-alias-bg-l1'] = L2
  T['--dsw-alias-bg-l2'] = OV
  T['--dsw-alias-label-error'] = error
  T['--dsw-alias-label-quaternary'] = textCaption
  T['--dsw-alias-fill-tsp-secondary'] = alpha(FG, 0.05)
  T['--dsw-alias-separator-primary'] = B2

  /* ---- Component-specific tokens ---- */
  T['--dsw-menu-surface-fill'] = alpha(L1, 0.86)
  T['--dsw-specific-menu'] = alpha(L1, 0.94)
  T['--dsw-specific-sidebar-fill'] = sidebarFill
  /* macOS windowed sidebar frosted glass: theme-dominant translucent tint (dark themes 90%)
   * plus soft neon accent washes folding into the native vibrancy blur. */
  const glassLight = luminance(sidebarFill) > 0.4
  const glassWashTop = mix(sidebarFill, accentStrong, 0.55)
  const glassWashBottom = mix(sidebarFill, p.neon, 0.55)
  T['--dsw-specific-sidebar-tint'] = alpha(sidebarFill, glassLight ? 0.82 : 0.90)
  T['--dsw-specific-sidebar-wash-top'] = alpha(glassWashTop, glassLight ? 0.16 : 0.14)
  T['--dsw-specific-sidebar-wash-top-clear'] = alpha(glassWashTop, 0)
  T['--dsw-specific-sidebar-wash-bottom'] = alpha(glassWashBottom, 0.10)
  T['--dsw-specific-sidebar-wash-bottom-clear'] = alpha(glassWashBottom, 0)
  T['--dsw-specific-sidebar-nav-item-active'] = sidebarActive
  T['--dsw-specific-sidebar-nav-item-active-accent'] = sidebarActiveAccent
  T['--dsw-specific-sidebar-right-flash'] = p.neon
  T['--dsw-specific-sidebar-glass-fill'] = 'rgb(255 255 255 / 0.14)'
  T['--dsw-specific-sidebar-glass-hover'] = 'rgb(255 255 255 / 0.2)'
  T['--dsw-specific-sidebar-glass-collapsed-fill'] = 'transparent'
  T['--dsw-specific-sidebar-glass-collapsed-hover'] = alpha(p.neon, 0.10)
  T['--dsw-specific-bubble'] = p.bubble ?? mix(BG, accentStrong, 0.30)
  T['--dsw-specific-bubble-highlight'] = mix(BG, p.neon, 0.22)
  T['--dsw-specific-file-upload-track'] = alpha(FG, 0.08)
  T['--dsw-specific-guide-hero'] = mix(BG, FG, 0.12)
  T['--dsw-specific-input-major'] = p.inputMajor ?? mix(BG, FG, 0.08)
  T['--dsw-specific-login-input'] = L2
  T['--dsw-specific-selector'] = L2
  T['--dsw-specific-tip'] = mix(BG, FG, 0.06)

  /* ---- Think fade and onboarding chrome ---- */
  T['--dsw-linear-gradient-think'] = `linear-gradient(180deg, ${BG} 20.19%, ${alpha(BG, 0)} 100%)`
  T['--dsw-linear-think-select'] = `linear-gradient(180deg, ${L2} 20.19%, ${alpha(L2, 0)} 100%)`
  T['--dsw-alias-onboarding-accent'] = p.neon
  const g1 = mix(accentStrong, BG, 0.15)
  const g3 = mix(p.neon, WHITE, 0.30)
  T['--dsw-gradient-onboarding-violet-stops'] = `${g1} 33.102%, ${accentStrong} 50.954%, ${g3} 85.326%, ${g1}`
  T['--dsw-gradient-onboarding-blue-stops'] = `${p.neon} 18.75%, ${infoFill} 51.78%, ${mix(infoFill, WHITE, 0.35)} 86.252%, ${p.neon}`
  T['--dsw-gradient-onboarding-cyan-stops'] = `${success} 21.154%, ${successAlt} 50.954%, ${mix(successAlt, WHITE, 0.35)} 85.326%, ${success}`
  T['--dsw-alias-onboarding-card-fill'] = alpha(L1, 0.80)
  T['--dsw-alias-onboarding-secondary-fill'] = L1
  T['--dsw-alias-onboarding-checkbox-border'] = alpha(FG, 0.2)

  /* ---- Shiki code highlighting ---- */
  T['--shiki-foreground'] = ensureContrastOn(textPrimary, [codeBlock], 4.5)
  T['--shiki-background'] = codeBlock
  T['--shiki-token-constant'] = S.constant
  T['--shiki-token-string'] = S.string
  T['--shiki-token-comment'] = S.comment
  T['--shiki-token-keyword'] = S.keyword
  T['--shiki-token-parameter'] = S.parameter
  T['--shiki-token-function'] = S.function
  T['--shiki-token-string-expression'] = S.string
  T['--shiki-token-punctuation'] = S.punctuation ?? textPrimary
  T['--shiki-token-link'] = link

  return T
}

/**
 * Glow variants: bright neon fills with dark ink, stronger neon focus/selection
 * and four extra neon shadow tokens used by toasts, hover cards and approvals.
 */
export function applyGlow(base, g) {
  const T = { ...base }
  const BG = base['--dsw-alias-bg-base']
  const WHITE = '#ffffff'
  const L1 = base['--dsw-alias-bg-layer-1']
  const L2 = base['--dsw-alias-bg-layer-2']
  const ink = g.ink
  const inkOn = (bg, min) => ensureContrast(ink, bg, min)
  const businessTertiary = mix(BG, g.business, 0.18)
  const business = ensureContrastOn(g.business, [businessTertiary, L1, L2, BG], 4.5)
  const link = ensureContrastOn(g.link, [BG, L1, L2], 4.5)

  T['--dsw-alias-brand-primary'] = g.primary
  T['--dsw-alias-brand-primary-invert'] = g.primary
  T['--dsw-alias-brand-primary-new-colorprimary-new-color'] = g.business
  T['--dsw-alias-appearance-selected-border'] = g.business
  T['--dsw-alias-appearance-selected-fill'] = businessTertiary
  T['--dsw-alias-button-primary-fill'] = g.primary
  T['--dsw-alias-button-primary-hover'] = g.primaryHover
  T['--dsw-alias-button-primary-dimmed'] = mix(g.primary, BG, 0.55)
  T['--dsw-alias-button-contrast-fill'] = g.primary
  T['--dsw-alias-button-info-fill'] = g.info
  T['--dsw-alias-button-info-hover'] = g.infoHover
  T['--dsw-alias-button-ghost-active-border'] = g.business
  T['--dsw-alias-button-ghost-active-fill'] = businessTertiary
  T['--dsw-alias-button-ghost-active-hover'] = mix(BG, g.business, 0.28)
  T['--dsw-alias-border-selected'] = g.business
  T['--dsw-alias-border-l3'] = mix(base['--dsw-alias-border-l3'], g.business, 0.30)
  T['--dsw-alias-border-l4'] = mix(base['--dsw-alias-border-l4'], g.business, 0.35)
  T['--dsw-alias-interactive-bg-hover'] = alpha(g.business, 0.10)
  T['--dsw-alias-interactive-bg-active'] = alpha(g.business, 0.17)
  T['--dsw-alias-interactive-bg-hover-accent'] = alpha(g.info, 0.22)
  T['--dsw-alias-chart-messages'] = business
  T['--dsw-alias-chart-tools'] = g.info
  T['--dsw-alias-trajectory-accent'] = g.info
  T['--dsw-alias-turn-trigger-bg-hover'] = alpha(g.business, 0.10)
  T['--dsw-alias-label-primary-foreground'] = ink
  T['--dsw-alias-label-primary-inverted'] = inkOn(g.primary, 4.5)
  T['--dsw-alias-label-on-color'] = inkOn(g.info, 4.5)
  T['--dsw-alias-label-deep-diving'] = business
  T['--dsw-alias-label-deep-diving-shimmer'] = g.info
  T['--dsw-alias-link'] = link
  T['--dsw-alias-markdown-citation'] = mix(BG, g.business, 0.12)
  T['--dsw-alias-state-business-primary'] = business
  T['--dsw-alias-state-business-tertiary'] = businessTertiary
  T['--dsw-alias-toast-bg'] = g.primary
  T['--dsw-alias-toast-label'] = inkOn(g.primary, 4.5)
  T['--dsw-alias-toast-action'] = ensureContrast(mix(inkOn(g.primary, 4.5), g.primary, 0.15), g.primary, 4.5)
  T['--dsw-alias-turn-trigger-bg-hover'] = alpha(g.business, 0.10)
  T['--dsw-specific-bubble-highlight'] = mix(BG, g.business, 0.26)
  T['--dsw-specific-sidebar-right-flash'] = g.primary
  T['--dsw-specific-sidebar-nav-item-active-accent'] = g.info
  T['--dsw-specific-sidebar-glass-collapsed-hover'] = alpha(g.business, 0.10)
  T['--dsw-alias-onboarding-accent'] = g.business
  T['--dsw-alias-onboarding-checkbox-border'] = alpha('#ffffff', 0.26)
  T['--shiki-token-link'] = link

  /* Extra neon shadow tokens (toasts, hover cards, approval panels). */
  const a = alpha(g.glowA, 0.30)
  const b = alpha(g.glowB, 0.22)
  const stroke = alpha(g.glowA, 0.72)
  T['--dsw-shadow-lv1'] = `0 0 12px 0 ${a}`
  T['--dsw-shadow-lv1-blur'] = `0 0 24px 0 ${b}`
  T['--dsw-shadow-lv2'] = `0 0 18px 0 ${a}, 0 0 36px 0 ${b}`
  T['--dsw-shadow-lv3'] = `0 0 0 1px ${stroke}, 0 0 20px 0 ${a}, 0 0 44px 0 ${b}`
  return T
}

export { mix, alpha, contrast as contrastRatio, ensureContrast, ensureContrastOn }
