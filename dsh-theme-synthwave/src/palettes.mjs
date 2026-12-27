/**
 * Curated Synthwave palettes (build-time data).
 * Base palettes follow the four installed VS Code themes; a few source colors
 * are brightened where the originals were illegible on their own dark
 * backgrounds (e.g. Fluoromachine's #8a2dc0 strings on #200933).
 * Glow variants are derived from a base palette with brighter neon fills,
 * dark ink on neon and neon glow shadows.
 */

export const BASE_PALETTES = [
  {
    id: 'synthwave-fluoromachine',
    label: 'Synthwave x Fluoromachine',
    source: 'webrender.synthwave-x-fluoromachine@0.0.15',
    bg: '#200933', fg: '#ffffff', sidebar: '#241b2f',
    sidebarActive: '#3a2458', sidebarActiveAccent: '#61e2ff',
    accentStrong: '#8a2dc0', accentHover: '#9d48cd', onAccent: '#ffffff',
    infoFill: '#9165f6', infoHover: '#a681ff',
    neon: '#fc199a', accentAlt: '#61e2ff', borderSelected: '#fc199a',
    link: '#fc199a', done: '#b16cff',
    success: '#36f9f6', successAlt: '#61e2ff',
    warn: '#ffcc00', warnAlt: '#ffd866',
    error: '#fa2e46', errorAlt: '#ff5c8a',
    codeBlock: '#2a1042', codeBanner: '#31164c', codeInline: '#2e1348',
    bubble: '#37165f', inputMajor: '#2a2139', selection: '#9165f6',
    syntax: {
      comment: '#7c86d6', string: '#b57bff', number: '#c084fc', constant: '#c084fc',
      keyword: '#f92aad', function: '#36f9f6', parameter: '#61e2ff',
      tag: '#ffcc00', link: '#fc199a', punctuation: '#b6b1b1',
    },
  },
  {
    id: 'synthwave-synthwave84',
    label: "SynthWave '84",
    source: 'robbowen.synthwave-vscode@0.1.20',
    bg: '#262335', fg: '#ffffff', sidebar: '#241b2f',
    sidebarActive: '#4d2c55', sidebarActiveAccent: '#36f9f6',
    accentStrong: '#614d85', accentHover: '#7a6998', onAccent: '#ffffff',
    infoFill: '#9b5de5', infoHover: '#b07cf0',
    neon: '#ff7edb', accentAlt: '#36f9f6', borderSelected: '#ff7edb',
    link: '#ff7edb', done: '#c084fc',
    success: '#72f1b8', successAlt: '#36f9f6',
    warn: '#fede5d', warnAlt: '#ffcc00',
    error: '#fe4450', errorAlt: '#ff6b81',
    codeBlock: '#2e2740', codeBanner: '#372c4a', codeInline: '#33283f',
    bubble: '#3d2748', inputMajor: '#2a2139', selection: '#ff7edb',
    syntax: {
      comment: '#848bbd', string: '#ff8b39', number: '#f97e72', constant: '#f97e72',
      keyword: '#fede5d', function: '#36f9f6', parameter: '#ff7edb',
      tag: '#72f1b8', link: '#ff7edb', punctuation: '#b6b1b1',
    },
  },
  {
    id: 'synthwave-blues',
    label: "SynthWave '84 Blues",
    source: 'sabrsorensen.synthwave-blues@0.1.21',
    bg: '#002335', fg: '#ffffff', sidebar: '#001b2f',
    sidebarActive: '#0a3350', sidebarActiveAccent: '#7ed0ff',
    accentStrong: '#004d85', accentHover: '#26699e', onAccent: '#ffffff',
    infoFill: '#0093ce', infoHover: '#27a8e0',
    neon: '#4ce9d9', accentAlt: '#7ed0ff', borderSelected: '#4ce9d9',
    link: '#7ed0ff', done: '#b07cff',
    success: '#72f1b8', successAlt: '#4ce9d9',
    warn: '#fede5d', warnAlt: '#ffd940',
    error: '#d64a53', errorAlt: '#ff7a8a',
    codeBlock: '#042a3d', codeBanner: '#0a3045', codeInline: '#082c40',
    bubble: '#06384f', inputMajor: '#002139', selection: '#4ce9d9',
    syntax: {
      comment: '#848bbd', string: '#ff8b39', number: '#f97e72', constant: '#f97e72',
      keyword: '#fede5d', function: '#36f9f6', parameter: '#7ed0ff',
      tag: '#72f1b8', link: '#7ed0ff', punctuation: '#b6b1b1',
    },
  },
  {
    id: 'synthwave-epic',
    label: 'Synthwave x Fluoromachine & epic animations',
    source: 'thecodemonkey.synthwave-x-fluoromachine-epic-animations@1.4.13',
    bg: '#262335', fg: '#ffffff', sidebar: '#241b2f',
    sidebarActive: '#3a2458', sidebarActiveAccent: '#61e2ff',
    accentStrong: '#8a2dc0', accentHover: '#9d48cd', onAccent: '#ffffff',
    infoFill: '#9165f6', infoHover: '#a681ff',
    neon: '#fc199a', accentAlt: '#61e2ff', borderSelected: '#fc199a',
    link: '#fc199a', done: '#b16cff',
    success: '#36f9f6', successAlt: '#61e2ff',
    warn: '#ffcc00', warnAlt: '#ffd866',
    error: '#fa2e46', errorAlt: '#ff5c8a',
    codeBlock: '#2e2740', codeBanner: '#372c4a', codeInline: '#33283f',
    bubble: '#3a234f', inputMajor: '#2a2139', selection: '#fc199a',
    syntax: {
      comment: '#7c86d6', string: '#b57bff', number: '#c084fc', constant: '#c084fc',
      keyword: '#f92aad', function: '#36f9f6', parameter: '#61e2ff',
      tag: '#ffcc00', link: '#fc199a', punctuation: '#b6b1b1',
    },
  },
]

export const GLOW_VARIANTS = [
  {
    id: 'synthwave-fluoromachine-glow',
    baseId: 'synthwave-fluoromachine',
    label: 'Synthwave x Fluoromachine · Neon Glow',
    glow: 'fluoromachine',
    primary: '#fc199a', primaryHover: '#ff5ccf', ink: '#12061f',
    info: '#36f9f6', infoHover: '#7af9ff',
    business: '#ff7edb', link: '#61e2ff',
    glowA: '#fc199a', glowB: '#61e2ff',
  },
  {
    id: 'synthwave-synthwave84-glow',
    baseId: 'synthwave-synthwave84',
    label: "SynthWave '84 · Neon Dreams",
    glow: 'synthwave84',
    primary: '#ff7edb', primaryHover: '#ffa8e8', ink: '#160a24',
    info: '#36f9f6', infoHover: '#7af9ff',
    business: '#ff7edb', link: '#36f9f6',
    glowA: '#ff7edb', glowB: '#36f9f6',
  },
]
