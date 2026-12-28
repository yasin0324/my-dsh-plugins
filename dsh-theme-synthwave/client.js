/* Synthwave themes for DeepSeek Harness — Client half.
 *
 * Six dark themes from the installed Synthwave VS Code family:
 *   Synthwave x Fluoromachine (+ Neon Glow variant)
 *   SynthWave '84 (+ Neon Dreams variant)
 *   SynthWave '84 Blues
 *   Synthwave x Fluoromachine & epic animations
 *
 * Themes are registered through the client `theme` service. A Settings → General
 * row shows all six as clickable preview cards (always visible, no extra toggle);
 * the choice is persisted in localStorage. Ownership is coordinated with the
 * Rainglow pack through the shared `dsh.theme.family` key so both packs can stay
 * enabled while the most recent choice wins, including across host adopt() resets.
 *
 * GENERATED FILE — edit src/client.template.js / src/palettes.mjs and run tools/build-client.mjs.
 */
window.__ModuleLoader__.load({
  id: 'dsh-theme-synthwave',
  factory(require) {
    var React = require('react');
    var h = React.createElement;

    var FAMILY_ID = 'dsh-theme-synthwave';
    var THEME_PREFIX = 'synthwave-';
    var DEFAULT_THEME_ID = 'synthwave-fluoromachine';
    var STORAGE_KEY = 'dsh.synthwave.selected';
    var FAMILY_KEY = 'dsh.theme.family';
    var RESUME_KEY = 'dsh.theme.resume.synthwave';
    var RESUME_WINDOW_MS = 2000;
    var GLOW_ATTR = 'data-dsh-synthwave-glow';
    var LOCALE_NS = 'settings.synthwave';
    var STYLE_ID = 'dsh-synthwave-theme-style';

    /* Inlined by tools/build-client.mjs. */
    var THEMES = [{"id":"synthwave-fluoromachine","label":"Synthwave x Fluoromachine","scheme":"dark","glow":null,"tokens":{"--dsw-alias-bg-base":"#200933","--dsw-alias-bg-layer-1":"#2c173e","--dsw-alias-bg-layer-2":"#362247","--dsw-alias-bg-layer-3":"#3f2b50","--dsw-alias-bg-overlay":"#4d3a5c","--dsw-alias-bg-module-platform":"#362247","--dsw-alias-bg-multi-select":"#360b3d","--dsw-alias-bg-document-preview":"#2a143c","--dsw-alias-bg-document-selection":"rgba(145, 101, 246, 0.3)","--dsw-alias-bg-presentation-stage":"#000000","--dsw-alias-bg-skeleton":"rgba(255, 255, 255, 0.08)","--dsw-alias-bg-mask-1":"rgba(0, 0, 0, 0.5)","--dsw-alias-bg-mask-2":"rgba(0, 0, 0, 0.2)","--dsw-alias-bg-mask-3":"rgba(0, 0, 0, 0.48)","--dsw-alias-bg-mask-drop":"rgba(44, 23, 62, 0.78)","--dsw-alias-bg-mask-photo":"rgba(0, 0, 0, 0.88)","--dsw-alias-border-l1":"#362247","--dsw-alias-border-l2":"#443054","--dsw-alias-border-l2-darkmode-thin":"#443054","--dsw-alias-border-l3":"#513f60","--dsw-alias-border-l4":"#635370","--dsw-alias-border-selected":"#fc199a","--dsw-alias-border-inverted":"rgba(255, 255, 255, 0.06)","--dsw-alias-border-inverted2":"rgba(255, 255, 255, 0.08)","--dsw-alias-brand-primary":"#8a2dc0","--dsw-alias-brand-primary-invert":"#8a2dc0","--dsw-alias-brand-primary-new-colorprimary-new-color":"#fc199a","--dsw-alias-brand-text":"#ffffff","--dsw-alias-appearance-selected-border":"#fc199a","--dsw-alias-appearance-selected-fill":"#430c43","--dsw-alias-button-primary-fill":"#8a2dc0","--dsw-alias-button-primary-hover":"#9d48cd","--dsw-alias-button-primary-dimmed":"#4d186e","--dsw-alias-button-contrast-fill":"#8a2dc0","--dsw-alias-button-elevated-fill":"#2c173e","--dsw-alias-button-floating-fill":"#362247","--dsw-alias-button-floating-hover":"#3f2b50","--dsw-alias-button-ghost-active-border":"#fc199a","--dsw-alias-button-ghost-active-fill":"#430c43","--dsw-alias-button-ghost-active-hover":"#590d4e","--dsw-alias-button-info-fill":"#9165f6","--dsw-alias-button-info-hover":"#a681ff","--dsw-alias-button-tool-bar-fill":"rgba(84, 85, 87, 0.5)","--dsw-alias-button-tool-bar-fill-invisible":"rgba(31, 31, 31, 0.36)","--dsw-alias-button-tool-bar-hover":"rgba(84, 85, 87, 0.6)","--dsw-alias-interactive-bg-hover":"rgba(252, 25, 154, 0.1)","--dsw-alias-interactive-bg-active":"rgba(252, 25, 154, 0.16)","--dsw-alias-interactive-bg-hover-accent":"rgba(97, 226, 255, 0.24)","--dsw-alias-interactive-bg-hover-danger":"rgba(255, 92, 138, 0.1)","--dsw-alias-interactive-bg-hover-solid":"#321d43","--dsw-alias-switch-thumb":"#ffffff","--dsw-alias-card-fill":"#362247","--dsw-alias-card-fill-hover":"#3f2b50","--dsw-alias-card-tile-fill":"rgba(255, 255, 255, 0.05)","--dsw-alias-chart-messages":"#fd46ae","--dsw-alias-chart-system":"#b3abba","--dsw-alias-chart-tools":"#8a2dc0","--dsw-alias-trajectory-accent":"#61e2ff","--dsw-alias-turn-trigger-bg":"#362247","--dsw-alias-turn-trigger-bg-hover":"rgba(252, 25, 154, 0.1)","--dsw-alias-code-diff-added":"rgba(54, 249, 246, 0.14)","--dsw-alias-code-diff-deleted":"rgba(255, 92, 138, 0.12)","--dsw-alias-file-diff-added-bg":"#242f52","--dsw-alias-file-diff-added-gutter":"#221f45","--dsw-alias-file-diff-added-marker":"#36f9f6","--dsw-alias-file-diff-deleted-bg":"#441641","--dsw-alias-file-diff-deleted-gutter":"#34103b","--dsw-alias-file-diff-deleted-marker":"#fb576a","--dsw-alias-hovercard-bg":"#0d0718","--dsw-alias-hovercard-label-primary":"#ffffff","--dsw-alias-hovercard-label-secondary":"#fecce9","--dsw-alias-hovercard-label-tertiary":"#fe9ed5","--dsw-alias-hovercard-state-done":"#cea2ff","--dsw-alias-hovercard-state-error":"#ff749c","--dsw-alias-toast-bg":"#8a2dc0","--dsw-alias-toast-label":"#ffffff","--dsw-alias-toast-action":"#ead9f4","--dsw-alias-tooltip-bg":"#0d0718","--dsw-alias-tooltip-key-bg":"#393442","--dsw-alias-tooltip-label":"#ffffff","--dsw-alias-illustration-background":"#271039","--dsw-alias-illustration-backing":"#3f2b50","--dsw-alias-illustration-detail":"#5a4968","--dsw-alias-illustration-surface":"#2d183f","--dsw-alias-illustration-inset":"#2d183f","--dsw-alias-illustration-shadow":"#2d183f","--dsw-alias-json-tree-hover":"rgba(255, 255, 255, 0.045)","--dsw-alias-json-tree-icon":"#b3abba","--dsw-alias-json-tree-keyword":"#f92aad","--dsw-alias-json-tree-number":"#c084fc","--dsw-alias-json-tree-property":"#61e2ff","--dsw-alias-json-tree-punctuation":"#b6b1b1","--dsw-alias-json-tree-string":"#b57bff","--dsw-alias-label-primary":"#ffffff","--dsw-alias-label-primary-bluish":"#fed6ed","--dsw-alias-label-primary-dimmed":"#e9e6eb","--dsw-alias-label-primary-foreground":"#ffffff","--dsw-alias-label-primary-inverted":"#ffffff","--dsw-alias-label-secondary":"#d2ced6","--dsw-alias-label-tertiary":"#b3abba","--dsw-alias-label-caption":"#94899d","--dsw-alias-label-dimmed":"#5e4e6c","--dsw-alias-label-document-preview":"#d2ced6","--dsw-alias-label-on-color":"#ffffff","--dsw-alias-label-shimmer":"rgba(255, 255, 255, 0.3)","--dsw-alias-label-deep-diving":"#fd46ae","--dsw-alias-label-deep-diving-shimmer":"#61e2ff","--dsw-alias-link":"#fd46ae","--dsw-alias-markdown-citation":"#360b3d","--dsw-alias-markdown-code-block":"#2a1042","--dsw-alias-markdown-code-block-banner":"#31164c","--dsw-alias-markdown-code-segment-selected":"#2c173e","--dsw-alias-markdown-code-segment-unselected":"#2a1042","--dsw-alias-markdown-inline-code":"#2e1348","--dsw-alias-markdown-placeholder":"#271039","--dsw-alias-markdown-tag":"#2e1348","--dsw-alias-menu-group-header-fill":"rgba(54, 34, 71, 0.94)","--dsw-alias-menu-icon":"#d2ced6","--dsw-alias-scrollbar-bg-l1":"#590d4e","--dsw-alias-scrollbar-bg-l2":"#660e54","--dsw-alias-scrollbar-hover-l1":"#7c105e","--dsw-alias-scrollbar-hover-l2":"#8a1164","--dsw-alias-state-business-primary":"#fd46ae","--dsw-alias-state-business-tertiary":"#430c43","--dsw-alias-state-done-primary":"#b370ff","--dsw-alias-state-error-primary":"#fb576a","--dsw-alias-state-error-secondary":"#ff5c8a","--dsw-alias-state-idle-primary":"#4d3a5c","--dsw-alias-state-success-primary":"#36f9f6","--dsw-alias-state-success-secondary":"#61e2ff","--dsw-alias-state-success-tertiary":"#242f52","--dsw-alias-state-warn-label":"#ffcc00","--dsw-alias-state-warn-primary":"#ffcc00","--dsw-alias-state-warn-secondary":"#ffd866","--dsw-alias-state-warn-tertiary":"#44282b","--dsw-alias-bg-layer-4":"#3f2b50","--dsw-alias-bg-l1":"#362247","--dsw-alias-bg-l2":"#4d3a5c","--dsw-alias-label-error":"#fb576a","--dsw-alias-label-quaternary":"#94899d","--dsw-alias-fill-tsp-secondary":"rgba(255, 255, 255, 0.05)","--dsw-alias-separator-primary":"#443054","--dsw-menu-surface-fill":"rgba(44, 23, 62, 0.86)","--dsw-specific-menu":"rgba(44, 23, 62, 0.94)","--dsw-specific-sidebar-fill":"#241b2f","--dsw-specific-sidebar-tint":"rgba(36, 27, 47, 0.9)","--dsw-specific-sidebar-wash-top":"rgba(92, 37, 127, 0.14)","--dsw-specific-sidebar-wash-top-clear":"rgba(92, 37, 127, 0)","--dsw-specific-sidebar-wash-bottom":"rgba(155, 26, 106, 0.1)","--dsw-specific-sidebar-wash-bottom-clear":"rgba(155, 26, 106, 0)","--dsw-specific-sidebar-nav-item-active":"#3a2458","--dsw-specific-sidebar-nav-item-active-accent":"#61e2ff","--dsw-specific-sidebar-right-flash":"#fc199a","--dsw-specific-sidebar-glass-fill":"rgb(255 255 255 / 0.14)","--dsw-specific-sidebar-glass-hover":"rgb(255 255 255 / 0.2)","--dsw-specific-sidebar-glass-collapsed-fill":"transparent","--dsw-specific-sidebar-glass-collapsed-hover":"rgba(252, 25, 154, 0.1)","--dsw-specific-bubble":"#37165f","--dsw-specific-bubble-highlight":"#500d4a","--dsw-specific-file-upload-track":"rgba(255, 255, 255, 0.08)","--dsw-specific-guide-hero":"#3b274b","--dsw-specific-input-major":"#2a2139","--dsw-specific-login-input":"#362247","--dsw-specific-selector":"#362247","--dsw-specific-tip":"#2d183f","--dsw-linear-gradient-think":"linear-gradient(180deg, #200933 20.19%, rgba(32, 9, 51, 0) 100%)","--dsw-linear-think-select":"linear-gradient(180deg, #362247 20.19%, rgba(54, 34, 71, 0) 100%)","--dsw-alias-onboarding-accent":"#fc199a","--dsw-gradient-onboarding-violet-stops":"#7a28ab 33.102%, #8a2dc0 50.954%, #fd5eb8 85.326%, #7a28ab","--dsw-gradient-onboarding-blue-stops":"#fc199a 18.75%, #9165f6 51.78%, #b89bf9 86.252%, #fc199a","--dsw-gradient-onboarding-cyan-stops":"#36f9f6 21.154%, #61e2ff 50.954%, #98ecff 85.326%, #36f9f6","--dsw-alias-onboarding-card-fill":"rgba(44, 23, 62, 0.8)","--dsw-alias-onboarding-secondary-fill":"#2c173e","--dsw-alias-onboarding-checkbox-border":"rgba(255, 255, 255, 0.2)","--shiki-foreground":"#ffffff","--shiki-background":"#2a1042","--shiki-token-constant":"#c084fc","--shiki-token-string":"#b57bff","--shiki-token-comment":"#7c86d6","--shiki-token-keyword":"#f92aad","--shiki-token-parameter":"#61e2ff","--shiki-token-function":"#36f9f6","--shiki-token-string-expression":"#b57bff","--shiki-token-punctuation":"#b6b1b1","--shiki-token-link":"#fd46ae"},"swatch":["#200933","#241b2f","#f92aad","#36f9f6","#b57bff","#8a2dc0"]},{"id":"synthwave-fluoromachine-glow","label":"Synthwave x Fluoromachine · Neon Glow","scheme":"dark","glow":"fluoromachine","tokens":{"--dsw-alias-bg-base":"#200933","--dsw-alias-bg-layer-1":"#2c173e","--dsw-alias-bg-layer-2":"#362247","--dsw-alias-bg-layer-3":"#3f2b50","--dsw-alias-bg-overlay":"#4d3a5c","--dsw-alias-bg-module-platform":"#362247","--dsw-alias-bg-multi-select":"#360b3d","--dsw-alias-bg-document-preview":"#2a143c","--dsw-alias-bg-document-selection":"rgba(145, 101, 246, 0.3)","--dsw-alias-bg-presentation-stage":"#000000","--dsw-alias-bg-skeleton":"rgba(255, 255, 255, 0.08)","--dsw-alias-bg-mask-1":"rgba(0, 0, 0, 0.5)","--dsw-alias-bg-mask-2":"rgba(0, 0, 0, 0.2)","--dsw-alias-bg-mask-3":"rgba(0, 0, 0, 0.48)","--dsw-alias-bg-mask-drop":"rgba(44, 23, 62, 0.78)","--dsw-alias-bg-mask-photo":"rgba(0, 0, 0, 0.88)","--dsw-alias-border-l1":"#362247","--dsw-alias-border-l2":"#443054","--dsw-alias-border-l2-darkmode-thin":"#443054","--dsw-alias-border-l3":"#855285","--dsw-alias-border-l4":"#9a6295","--dsw-alias-border-selected":"#ff7edb","--dsw-alias-border-inverted":"rgba(255, 255, 255, 0.06)","--dsw-alias-border-inverted2":"rgba(255, 255, 255, 0.08)","--dsw-alias-brand-primary":"#fc199a","--dsw-alias-brand-primary-invert":"#fc199a","--dsw-alias-brand-primary-new-colorprimary-new-color":"#ff7edb","--dsw-alias-brand-text":"#ffffff","--dsw-alias-appearance-selected-border":"#ff7edb","--dsw-alias-appearance-selected-fill":"#481e51","--dsw-alias-button-primary-fill":"#fc199a","--dsw-alias-button-primary-hover":"#ff5ccf","--dsw-alias-button-primary-dimmed":"#831061","--dsw-alias-button-contrast-fill":"#fc199a","--dsw-alias-button-elevated-fill":"#2c173e","--dsw-alias-button-floating-fill":"#362247","--dsw-alias-button-floating-hover":"#3f2b50","--dsw-alias-button-ghost-active-border":"#ff7edb","--dsw-alias-button-ghost-active-fill":"#481e51","--dsw-alias-button-ghost-active-hover":"#5e2a62","--dsw-alias-button-info-fill":"#36f9f6","--dsw-alias-button-info-hover":"#7af9ff","--dsw-alias-button-tool-bar-fill":"rgba(84, 85, 87, 0.5)","--dsw-alias-button-tool-bar-fill-invisible":"rgba(31, 31, 31, 0.36)","--dsw-alias-button-tool-bar-hover":"rgba(84, 85, 87, 0.6)","--dsw-alias-interactive-bg-hover":"rgba(255, 126, 219, 0.1)","--dsw-alias-interactive-bg-active":"rgba(255, 126, 219, 0.17)","--dsw-alias-interactive-bg-hover-accent":"rgba(54, 249, 246, 0.22)","--dsw-alias-interactive-bg-hover-danger":"rgba(255, 92, 138, 0.1)","--dsw-alias-interactive-bg-hover-solid":"#321d43","--dsw-alias-switch-thumb":"#ffffff","--dsw-alias-card-fill":"#362247","--dsw-alias-card-fill-hover":"#3f2b50","--dsw-alias-card-tile-fill":"rgba(255, 255, 255, 0.05)","--dsw-alias-chart-messages":"#ff7edb","--dsw-alias-chart-system":"#b3abba","--dsw-alias-chart-tools":"#36f9f6","--dsw-alias-trajectory-accent":"#36f9f6","--dsw-alias-turn-trigger-bg":"#362247","--dsw-alias-turn-trigger-bg-hover":"rgba(255, 126, 219, 0.1)","--dsw-alias-code-diff-added":"rgba(54, 249, 246, 0.14)","--dsw-alias-code-diff-deleted":"rgba(255, 92, 138, 0.12)","--dsw-alias-file-diff-added-bg":"#242f52","--dsw-alias-file-diff-added-gutter":"#221f45","--dsw-alias-file-diff-added-marker":"#36f9f6","--dsw-alias-file-diff-deleted-bg":"#441641","--dsw-alias-file-diff-deleted-gutter":"#34103b","--dsw-alias-file-diff-deleted-marker":"#fb576a","--dsw-alias-hovercard-bg":"#0d0718","--dsw-alias-hovercard-label-primary":"#ffffff","--dsw-alias-hovercard-label-secondary":"#fecce9","--dsw-alias-hovercard-label-tertiary":"#fe9ed5","--dsw-alias-hovercard-state-done":"#cea2ff","--dsw-alias-hovercard-state-error":"#ff749c","--dsw-alias-toast-bg":"#fc199a","--dsw-alias-toast-label":"#12061f","--dsw-alias-toast-action":"#350931","--dsw-alias-tooltip-bg":"#0d0718","--dsw-alias-tooltip-key-bg":"#393442","--dsw-alias-tooltip-label":"#ffffff","--dsw-alias-illustration-background":"#271039","--dsw-alias-illustration-backing":"#3f2b50","--dsw-alias-illustration-detail":"#5a4968","--dsw-alias-illustration-surface":"#2d183f","--dsw-alias-illustration-inset":"#2d183f","--dsw-alias-illustration-shadow":"#2d183f","--dsw-alias-json-tree-hover":"rgba(255, 255, 255, 0.045)","--dsw-alias-json-tree-icon":"#b3abba","--dsw-alias-json-tree-keyword":"#f92aad","--dsw-alias-json-tree-number":"#c084fc","--dsw-alias-json-tree-property":"#61e2ff","--dsw-alias-json-tree-punctuation":"#b6b1b1","--dsw-alias-json-tree-string":"#b57bff","--dsw-alias-label-primary":"#ffffff","--dsw-alias-label-primary-bluish":"#fed6ed","--dsw-alias-label-primary-dimmed":"#e9e6eb","--dsw-alias-label-primary-foreground":"#12061f","--dsw-alias-label-primary-inverted":"#12061f","--dsw-alias-label-secondary":"#d2ced6","--dsw-alias-label-tertiary":"#b3abba","--dsw-alias-label-caption":"#94899d","--dsw-alias-label-dimmed":"#5e4e6c","--dsw-alias-label-document-preview":"#d2ced6","--dsw-alias-label-on-color":"#12061f","--dsw-alias-label-shimmer":"rgba(255, 255, 255, 0.3)","--dsw-alias-label-deep-diving":"#ff7edb","--dsw-alias-label-deep-diving-shimmer":"#36f9f6","--dsw-alias-link":"#61e2ff","--dsw-alias-markdown-citation":"#3b1747","--dsw-alias-markdown-code-block":"#2a1042","--dsw-alias-markdown-code-block-banner":"#31164c","--dsw-alias-markdown-code-segment-selected":"#2c173e","--dsw-alias-markdown-code-segment-unselected":"#2a1042","--dsw-alias-markdown-inline-code":"#2e1348","--dsw-alias-markdown-placeholder":"#271039","--dsw-alias-markdown-tag":"#2e1348","--dsw-alias-menu-group-header-fill":"rgba(54, 34, 71, 0.94)","--dsw-alias-menu-icon":"#d2ced6","--dsw-alias-scrollbar-bg-l1":"#590d4e","--dsw-alias-scrollbar-bg-l2":"#660e54","--dsw-alias-scrollbar-hover-l1":"#7c105e","--dsw-alias-scrollbar-hover-l2":"#8a1164","--dsw-alias-state-business-primary":"#ff7edb","--dsw-alias-state-business-tertiary":"#481e51","--dsw-alias-state-done-primary":"#b370ff","--dsw-alias-state-error-primary":"#fb576a","--dsw-alias-state-error-secondary":"#ff5c8a","--dsw-alias-state-idle-primary":"#4d3a5c","--dsw-alias-state-success-primary":"#36f9f6","--dsw-alias-state-success-secondary":"#61e2ff","--dsw-alias-state-success-tertiary":"#242f52","--dsw-alias-state-warn-label":"#ffcc00","--dsw-alias-state-warn-primary":"#ffcc00","--dsw-alias-state-warn-secondary":"#ffd866","--dsw-alias-state-warn-tertiary":"#44282b","--dsw-alias-bg-layer-4":"#3f2b50","--dsw-alias-bg-l1":"#362247","--dsw-alias-bg-l2":"#4d3a5c","--dsw-alias-label-error":"#fb576a","--dsw-alias-label-quaternary":"#94899d","--dsw-alias-fill-tsp-secondary":"rgba(255, 255, 255, 0.05)","--dsw-alias-separator-primary":"#443054","--dsw-menu-surface-fill":"rgba(44, 23, 62, 0.86)","--dsw-specific-menu":"rgba(44, 23, 62, 0.94)","--dsw-specific-sidebar-fill":"#241b2f","--dsw-specific-sidebar-tint":"rgba(36, 27, 47, 0.9)","--dsw-specific-sidebar-wash-top":"rgba(92, 37, 127, 0.14)","--dsw-specific-sidebar-wash-top-clear":"rgba(92, 37, 127, 0)","--dsw-specific-sidebar-wash-bottom":"rgba(155, 26, 106, 0.1)","--dsw-specific-sidebar-wash-bottom-clear":"rgba(155, 26, 106, 0)","--dsw-specific-sidebar-nav-item-active":"#3a2458","--dsw-specific-sidebar-nav-item-active-accent":"#36f9f6","--dsw-specific-sidebar-right-flash":"#fc199a","--dsw-specific-sidebar-glass-fill":"rgb(255 255 255 / 0.14)","--dsw-specific-sidebar-glass-hover":"rgb(255 255 255 / 0.2)","--dsw-specific-sidebar-glass-collapsed-fill":"transparent","--dsw-specific-sidebar-glass-collapsed-hover":"rgba(255, 126, 219, 0.1)","--dsw-specific-bubble":"#37165f","--dsw-specific-bubble-highlight":"#5a275f","--dsw-specific-file-upload-track":"rgba(255, 255, 255, 0.08)","--dsw-specific-guide-hero":"#3b274b","--dsw-specific-input-major":"#2a2139","--dsw-specific-login-input":"#362247","--dsw-specific-selector":"#362247","--dsw-specific-tip":"#2d183f","--dsw-linear-gradient-think":"linear-gradient(180deg, #200933 20.19%, rgba(32, 9, 51, 0) 100%)","--dsw-linear-think-select":"linear-gradient(180deg, #362247 20.19%, rgba(54, 34, 71, 0) 100%)","--dsw-alias-onboarding-accent":"#ff7edb","--dsw-gradient-onboarding-violet-stops":"#7a28ab 33.102%, #8a2dc0 50.954%, #fd5eb8 85.326%, #7a28ab","--dsw-gradient-onboarding-blue-stops":"#fc199a 18.75%, #9165f6 51.78%, #b89bf9 86.252%, #fc199a","--dsw-gradient-onboarding-cyan-stops":"#36f9f6 21.154%, #61e2ff 50.954%, #98ecff 85.326%, #36f9f6","--dsw-alias-onboarding-card-fill":"rgba(44, 23, 62, 0.8)","--dsw-alias-onboarding-secondary-fill":"#2c173e","--dsw-alias-onboarding-checkbox-border":"rgba(255, 255, 255, 0.26)","--shiki-foreground":"#ffffff","--shiki-background":"#2a1042","--shiki-token-constant":"#c084fc","--shiki-token-string":"#b57bff","--shiki-token-comment":"#7c86d6","--shiki-token-keyword":"#f92aad","--shiki-token-parameter":"#61e2ff","--shiki-token-function":"#36f9f6","--shiki-token-string-expression":"#b57bff","--shiki-token-punctuation":"#b6b1b1","--shiki-token-link":"#61e2ff","--dsw-shadow-lv1":"0 0 12px 0 rgba(252, 25, 154, 0.3)","--dsw-shadow-lv1-blur":"0 0 24px 0 rgba(97, 226, 255, 0.22)","--dsw-shadow-lv2":"0 0 18px 0 rgba(252, 25, 154, 0.3), 0 0 36px 0 rgba(97, 226, 255, 0.22)","--dsw-shadow-lv3":"0 0 0 1px rgba(252, 25, 154, 0.72), 0 0 20px 0 rgba(252, 25, 154, 0.3), 0 0 44px 0 rgba(97, 226, 255, 0.22)"},"swatch":["#200933","#241b2f","#f92aad","#36f9f6","#b57bff","#fc199a"]},{"id":"synthwave-synthwave84","label":"SynthWave '84","scheme":"dark","glow":null,"tokens":{"--dsw-alias-bg-base":"#262335","--dsw-alias-bg-layer-1":"#322f40","--dsw-alias-bg-layer-2":"#3c3949","--dsw-alias-bg-layer-3":"#444251","--dsw-alias-bg-overlay":"#514f5d","--dsw-alias-bg-module-platform":"#3c3949","--dsw-alias-bg-multi-select":"#3c2c46","--dsw-alias-bg-document-preview":"#302d3e","--dsw-alias-bg-document-selection":"rgba(255, 126, 219, 0.3)","--dsw-alias-bg-presentation-stage":"#000000","--dsw-alias-bg-skeleton":"rgba(255, 255, 255, 0.08)","--dsw-alias-bg-mask-1":"rgba(0, 0, 0, 0.5)","--dsw-alias-bg-mask-2":"rgba(0, 0, 0, 0.2)","--dsw-alias-bg-mask-3":"rgba(0, 0, 0, 0.48)","--dsw-alias-bg-mask-drop":"rgba(50, 47, 64, 0.78)","--dsw-alias-bg-mask-photo":"rgba(0, 0, 0, 0.88)","--dsw-alias-border-l1":"#3c3949","--dsw-alias-border-l2":"#494655","--dsw-alias-border-l2-darkmode-thin":"#494655","--dsw-alias-border-l3":"#565361","--dsw-alias-border-l4":"#676572","--dsw-alias-border-selected":"#ff7edb","--dsw-alias-border-inverted":"rgba(255, 255, 255, 0.06)","--dsw-alias-border-inverted2":"rgba(255, 255, 255, 0.08)","--dsw-alias-brand-primary":"#614d85","--dsw-alias-brand-primary-invert":"#614d85","--dsw-alias-brand-primary-new-colorprimary-new-color":"#ff7edb","--dsw-alias-brand-text":"#ffffff","--dsw-alias-appearance-selected-border":"#ff7edb","--dsw-alias-appearance-selected-fill":"#493250","--dsw-alias-button-primary-fill":"#614d85","--dsw-alias-button-primary-hover":"#7a6998","--dsw-alias-button-primary-dimmed":"#3f3557","--dsw-alias-button-contrast-fill":"#614d85","--dsw-alias-button-elevated-fill":"#322f40","--dsw-alias-button-floating-fill":"#3c3949","--dsw-alias-button-floating-hover":"#444251","--dsw-alias-button-ghost-active-border":"#ff7edb","--dsw-alias-button-ghost-active-fill":"#493250","--dsw-alias-button-ghost-active-hover":"#5e3b60","--dsw-alias-button-info-fill":"#9b5de5","--dsw-alias-button-info-hover":"#b07cf0","--dsw-alias-button-tool-bar-fill":"rgba(84, 85, 87, 0.5)","--dsw-alias-button-tool-bar-fill-invisible":"rgba(31, 31, 31, 0.36)","--dsw-alias-button-tool-bar-hover":"rgba(84, 85, 87, 0.6)","--dsw-alias-interactive-bg-hover":"rgba(255, 126, 219, 0.1)","--dsw-alias-interactive-bg-active":"rgba(255, 126, 219, 0.16)","--dsw-alias-interactive-bg-hover-accent":"rgba(54, 249, 246, 0.24)","--dsw-alias-interactive-bg-hover-danger":"rgba(255, 107, 129, 0.1)","--dsw-alias-interactive-bg-hover-solid":"#373545","--dsw-alias-switch-thumb":"#ffffff","--dsw-alias-card-fill":"#3c3949","--dsw-alias-card-fill-hover":"#444251","--dsw-alias-card-tile-fill":"rgba(255, 255, 255, 0.05)","--dsw-alias-chart-messages":"#ff7edb","--dsw-alias-chart-system":"#b5b4ba","--dsw-alias-chart-tools":"#614d85","--dsw-alias-trajectory-accent":"#36f9f6","--dsw-alias-turn-trigger-bg":"#3c3949","--dsw-alias-turn-trigger-bg-hover":"rgba(255, 126, 219, 0.1)","--dsw-alias-code-diff-added":"rgba(114, 241, 184, 0.14)","--dsw-alias-code-diff-deleted":"rgba(255, 107, 129, 0.12)","--dsw-alias-file-diff-added-bg":"#32444a","--dsw-alias-file-diff-added-gutter":"#2d3641","--dsw-alias-file-diff-added-marker":"#72f1b8","--dsw-alias-file-diff-deleted-bg":"#492f41","--dsw-alias-file-diff-deleted-gutter":"#3a293c","--dsw-alias-file-diff-deleted-marker":"#fe7c85","--dsw-alias-hovercard-bg":"#0d0718","--dsw-alias-hovercard-label-primary":"#ffffff","--dsw-alias-hovercard-label-secondary":"#ffe3f7","--dsw-alias-hovercard-label-tertiary":"#ffc9f0","--dsw-alias-hovercard-state-done":"#d9b4fd","--dsw-alias-hovercard-state-error":"#ff8194","--dsw-alias-toast-bg":"#614d85","--dsw-alias-toast-label":"#ffffff","--dsw-alias-toast-action":"#e3dfe9","--dsw-alias-tooltip-bg":"#0d0718","--dsw-alias-tooltip-key-bg":"#393442","--dsw-alias-tooltip-label":"#ffffff","--dsw-alias-illustration-background":"#2d2a3b","--dsw-alias-illustration-backing":"#444251","--dsw-alias-illustration-detail":"#5e5c6a","--dsw-alias-illustration-surface":"#333041","--dsw-alias-illustration-inset":"#333041","--dsw-alias-illustration-shadow":"#333041","--dsw-alias-json-tree-hover":"rgba(255, 255, 255, 0.045)","--dsw-alias-json-tree-icon":"#b5b4ba","--dsw-alias-json-tree-keyword":"#fede5d","--dsw-alias-json-tree-number":"#f97e72","--dsw-alias-json-tree-property":"#ff7edb","--dsw-alias-json-tree-punctuation":"#b6b1b1","--dsw-alias-json-tree-string":"#ff8b39","--dsw-alias-label-primary":"#ffffff","--dsw-alias-label-primary-bluish":"#ffe8f9","--dsw-alias-label-primary-dimmed":"#e9e9eb","--dsw-alias-label-primary-foreground":"#ffffff","--dsw-alias-label-primary-inverted":"#ffffff","--dsw-alias-label-secondary":"#d4d3d7","--dsw-alias-label-tertiary":"#b5b4ba","--dsw-alias-label-caption":"#97959e","--dsw-alias-label-dimmed":"#63616e","--dsw-alias-label-document-preview":"#d4d3d7","--dsw-alias-label-on-color":"#ffffff","--dsw-alias-label-shimmer":"rgba(255, 255, 255, 0.3)","--dsw-alias-label-deep-diving":"#ff7edb","--dsw-alias-label-deep-diving-shimmer":"#36f9f6","--dsw-alias-link":"#ff7edb","--dsw-alias-markdown-citation":"#3c2c46","--dsw-alias-markdown-code-block":"#2e2740","--dsw-alias-markdown-code-block-banner":"#372c4a","--dsw-alias-markdown-code-segment-selected":"#322f40","--dsw-alias-markdown-code-segment-unselected":"#2e2740","--dsw-alias-markdown-inline-code":"#33283f","--dsw-alias-markdown-placeholder":"#2d2a3b","--dsw-alias-markdown-tag":"#33283f","--dsw-alias-menu-group-header-fill":"rgba(60, 57, 73, 0.94)","--dsw-alias-menu-icon":"#d4d3d7","--dsw-alias-scrollbar-bg-l1":"#5e3b60","--dsw-alias-scrollbar-bg-l2":"#6b406a","--dsw-alias-scrollbar-hover-l1":"#81497b","--dsw-alias-scrollbar-hover-l2":"#8e4f85","--dsw-alias-state-business-primary":"#ff7edb","--dsw-alias-state-business-tertiary":"#493250","--dsw-alias-state-done-primary":"#c48bfc","--dsw-alias-state-error-primary":"#fe7c85","--dsw-alias-state-error-secondary":"#ff6b81","--dsw-alias-state-idle-primary":"#514f5d","--dsw-alias-state-success-primary":"#72f1b8","--dsw-alias-state-success-secondary":"#36f9f6","--dsw-alias-state-success-tertiary":"#32444a","--dsw-alias-state-warn-label":"#fede5d","--dsw-alias-state-warn-primary":"#fede5d","--dsw-alias-state-warn-secondary":"#ffcc00","--dsw-alias-state-warn-tertiary":"#49413b","--dsw-alias-bg-layer-4":"#444251","--dsw-alias-bg-l1":"#3c3949","--dsw-alias-bg-l2":"#514f5d","--dsw-alias-label-error":"#fe7c85","--dsw-alias-label-quaternary":"#97959e","--dsw-alias-fill-tsp-secondary":"rgba(255, 255, 255, 0.05)","--dsw-alias-separator-primary":"#494655","--dsw-menu-surface-fill":"rgba(50, 47, 64, 0.86)","--dsw-specific-menu":"rgba(50, 47, 64, 0.94)","--dsw-specific-sidebar-fill":"#241b2f","--dsw-specific-sidebar-tint":"rgba(36, 27, 47, 0.9)","--dsw-specific-sidebar-wash-top":"rgba(70, 55, 94, 0.14)","--dsw-specific-sidebar-wash-top-clear":"rgba(70, 55, 94, 0)","--dsw-specific-sidebar-wash-bottom":"rgba(156, 81, 142, 0.1)","--dsw-specific-sidebar-wash-bottom-clear":"rgba(156, 81, 142, 0)","--dsw-specific-sidebar-nav-item-active":"#4d2c55","--dsw-specific-sidebar-nav-item-active-accent":"#36f9f6","--dsw-specific-sidebar-right-flash":"#ff7edb","--dsw-specific-sidebar-glass-fill":"rgb(255 255 255 / 0.14)","--dsw-specific-sidebar-glass-hover":"rgb(255 255 255 / 0.2)","--dsw-specific-sidebar-glass-collapsed-fill":"transparent","--dsw-specific-sidebar-glass-collapsed-hover":"rgba(255, 126, 219, 0.1)","--dsw-specific-bubble":"#3d2748","--dsw-specific-bubble-highlight":"#56375a","--dsw-specific-file-upload-track":"rgba(255, 255, 255, 0.08)","--dsw-specific-guide-hero":"#403d4d","--dsw-specific-input-major":"#2a2139","--dsw-specific-login-input":"#3c3949","--dsw-specific-selector":"#3c3949","--dsw-specific-tip":"#333041","--dsw-linear-gradient-think":"linear-gradient(180deg, #262335 20.19%, rgba(38, 35, 53, 0) 100%)","--dsw-linear-think-select":"linear-gradient(180deg, #3c3949 20.19%, rgba(60, 57, 73, 0) 100%)","--dsw-alias-onboarding-accent":"#ff7edb","--dsw-gradient-onboarding-violet-stops":"#584779 33.102%, #614d85 50.954%, #ffa5e6 85.326%, #584779","--dsw-gradient-onboarding-blue-stops":"#ff7edb 18.75%, #9b5de5 51.78%, #be96ee 86.252%, #ff7edb","--dsw-gradient-onboarding-cyan-stops":"#72f1b8 21.154%, #36f9f6 50.954%, #7cfbf9 85.326%, #72f1b8","--dsw-alias-onboarding-card-fill":"rgba(50, 47, 64, 0.8)","--dsw-alias-onboarding-secondary-fill":"#322f40","--dsw-alias-onboarding-checkbox-border":"rgba(255, 255, 255, 0.2)","--shiki-foreground":"#ffffff","--shiki-background":"#2e2740","--shiki-token-constant":"#f97e72","--shiki-token-string":"#ff8b39","--shiki-token-comment":"#848bbd","--shiki-token-keyword":"#fede5d","--shiki-token-parameter":"#ff7edb","--shiki-token-function":"#36f9f6","--shiki-token-string-expression":"#ff8b39","--shiki-token-punctuation":"#b6b1b1","--shiki-token-link":"#ff7edb"},"swatch":["#262335","#241b2f","#fede5d","#36f9f6","#ff8b39","#614d85"]},{"id":"synthwave-synthwave84-glow","label":"SynthWave '84 · Neon Dreams","scheme":"dark","glow":"synthwave84","tokens":{"--dsw-alias-bg-base":"#262335","--dsw-alias-bg-layer-1":"#322f40","--dsw-alias-bg-layer-2":"#3c3949","--dsw-alias-bg-layer-3":"#444251","--dsw-alias-bg-overlay":"#514f5d","--dsw-alias-bg-module-platform":"#3c3949","--dsw-alias-bg-multi-select":"#3c2c46","--dsw-alias-bg-document-preview":"#302d3e","--dsw-alias-bg-document-selection":"rgba(255, 126, 219, 0.3)","--dsw-alias-bg-presentation-stage":"#000000","--dsw-alias-bg-skeleton":"rgba(255, 255, 255, 0.08)","--dsw-alias-bg-mask-1":"rgba(0, 0, 0, 0.5)","--dsw-alias-bg-mask-2":"rgba(0, 0, 0, 0.2)","--dsw-alias-bg-mask-3":"rgba(0, 0, 0, 0.48)","--dsw-alias-bg-mask-drop":"rgba(50, 47, 64, 0.78)","--dsw-alias-bg-mask-photo":"rgba(0, 0, 0, 0.88)","--dsw-alias-border-l1":"#3c3949","--dsw-alias-border-l2":"#494655","--dsw-alias-border-l2-darkmode-thin":"#494655","--dsw-alias-border-l3":"#896086","--dsw-alias-border-l4":"#9c6e97","--dsw-alias-border-selected":"#ff7edb","--dsw-alias-border-inverted":"rgba(255, 255, 255, 0.06)","--dsw-alias-border-inverted2":"rgba(255, 255, 255, 0.08)","--dsw-alias-brand-primary":"#ff7edb","--dsw-alias-brand-primary-invert":"#ff7edb","--dsw-alias-brand-primary-new-colorprimary-new-color":"#ff7edb","--dsw-alias-brand-text":"#ffffff","--dsw-alias-appearance-selected-border":"#ff7edb","--dsw-alias-appearance-selected-fill":"#4d3353","--dsw-alias-button-primary-fill":"#ff7edb","--dsw-alias-button-primary-hover":"#ffa8e8","--dsw-alias-button-primary-dimmed":"#884c80","--dsw-alias-button-contrast-fill":"#ff7edb","--dsw-alias-button-elevated-fill":"#322f40","--dsw-alias-button-floating-fill":"#3c3949","--dsw-alias-button-floating-hover":"#444251","--dsw-alias-button-ghost-active-border":"#ff7edb","--dsw-alias-button-ghost-active-fill":"#4d3353","--dsw-alias-button-ghost-active-hover":"#633c63","--dsw-alias-button-info-fill":"#36f9f6","--dsw-alias-button-info-hover":"#7af9ff","--dsw-alias-button-tool-bar-fill":"rgba(84, 85, 87, 0.5)","--dsw-alias-button-tool-bar-fill-invisible":"rgba(31, 31, 31, 0.36)","--dsw-alias-button-tool-bar-hover":"rgba(84, 85, 87, 0.6)","--dsw-alias-interactive-bg-hover":"rgba(255, 126, 219, 0.1)","--dsw-alias-interactive-bg-active":"rgba(255, 126, 219, 0.17)","--dsw-alias-interactive-bg-hover-accent":"rgba(54, 249, 246, 0.22)","--dsw-alias-interactive-bg-hover-danger":"rgba(255, 107, 129, 0.1)","--dsw-alias-interactive-bg-hover-solid":"#373545","--dsw-alias-switch-thumb":"#ffffff","--dsw-alias-card-fill":"#3c3949","--dsw-alias-card-fill-hover":"#444251","--dsw-alias-card-tile-fill":"rgba(255, 255, 255, 0.05)","--dsw-alias-chart-messages":"#ff7edb","--dsw-alias-chart-system":"#b5b4ba","--dsw-alias-chart-tools":"#36f9f6","--dsw-alias-trajectory-accent":"#36f9f6","--dsw-alias-turn-trigger-bg":"#3c3949","--dsw-alias-turn-trigger-bg-hover":"rgba(255, 126, 219, 0.1)","--dsw-alias-code-diff-added":"rgba(114, 241, 184, 0.14)","--dsw-alias-code-diff-deleted":"rgba(255, 107, 129, 0.12)","--dsw-alias-file-diff-added-bg":"#32444a","--dsw-alias-file-diff-added-gutter":"#2d3641","--dsw-alias-file-diff-added-marker":"#72f1b8","--dsw-alias-file-diff-deleted-bg":"#492f41","--dsw-alias-file-diff-deleted-gutter":"#3a293c","--dsw-alias-file-diff-deleted-marker":"#fe7c85","--dsw-alias-hovercard-bg":"#0d0718","--dsw-alias-hovercard-label-primary":"#ffffff","--dsw-alias-hovercard-label-secondary":"#ffe3f7","--dsw-alias-hovercard-label-tertiary":"#ffc9f0","--dsw-alias-hovercard-state-done":"#d9b4fd","--dsw-alias-hovercard-state-error":"#ff8194","--dsw-alias-toast-bg":"#ff7edb","--dsw-alias-toast-label":"#160a24","--dsw-alias-toast-action":"#391b3f","--dsw-alias-tooltip-bg":"#0d0718","--dsw-alias-tooltip-key-bg":"#393442","--dsw-alias-tooltip-label":"#ffffff","--dsw-alias-illustration-background":"#2d2a3b","--dsw-alias-illustration-backing":"#444251","--dsw-alias-illustration-detail":"#5e5c6a","--dsw-alias-illustration-surface":"#333041","--dsw-alias-illustration-inset":"#333041","--dsw-alias-illustration-shadow":"#333041","--dsw-alias-json-tree-hover":"rgba(255, 255, 255, 0.045)","--dsw-alias-json-tree-icon":"#b5b4ba","--dsw-alias-json-tree-keyword":"#fede5d","--dsw-alias-json-tree-number":"#f97e72","--dsw-alias-json-tree-property":"#ff7edb","--dsw-alias-json-tree-punctuation":"#b6b1b1","--dsw-alias-json-tree-string":"#ff8b39","--dsw-alias-label-primary":"#ffffff","--dsw-alias-label-primary-bluish":"#ffe8f9","--dsw-alias-label-primary-dimmed":"#e9e9eb","--dsw-alias-label-primary-foreground":"#160a24","--dsw-alias-label-primary-inverted":"#160a24","--dsw-alias-label-secondary":"#d4d3d7","--dsw-alias-label-tertiary":"#b5b4ba","--dsw-alias-label-caption":"#97959e","--dsw-alias-label-dimmed":"#63616e","--dsw-alias-label-document-preview":"#d4d3d7","--dsw-alias-label-on-color":"#160a24","--dsw-alias-label-shimmer":"rgba(255, 255, 255, 0.3)","--dsw-alias-label-deep-diving":"#ff7edb","--dsw-alias-label-deep-diving-shimmer":"#36f9f6","--dsw-alias-link":"#36f9f6","--dsw-alias-markdown-citation":"#402e49","--dsw-alias-markdown-code-block":"#2e2740","--dsw-alias-markdown-code-block-banner":"#372c4a","--dsw-alias-markdown-code-segment-selected":"#322f40","--dsw-alias-markdown-code-segment-unselected":"#2e2740","--dsw-alias-markdown-inline-code":"#33283f","--dsw-alias-markdown-placeholder":"#2d2a3b","--dsw-alias-markdown-tag":"#33283f","--dsw-alias-menu-group-header-fill":"rgba(60, 57, 73, 0.94)","--dsw-alias-menu-icon":"#d4d3d7","--dsw-alias-scrollbar-bg-l1":"#5e3b60","--dsw-alias-scrollbar-bg-l2":"#6b406a","--dsw-alias-scrollbar-hover-l1":"#81497b","--dsw-alias-scrollbar-hover-l2":"#8e4f85","--dsw-alias-state-business-primary":"#ff7edb","--dsw-alias-state-business-tertiary":"#4d3353","--dsw-alias-state-done-primary":"#c48bfc","--dsw-alias-state-error-primary":"#fe7c85","--dsw-alias-state-error-secondary":"#ff6b81","--dsw-alias-state-idle-primary":"#514f5d","--dsw-alias-state-success-primary":"#72f1b8","--dsw-alias-state-success-secondary":"#36f9f6","--dsw-alias-state-success-tertiary":"#32444a","--dsw-alias-state-warn-label":"#fede5d","--dsw-alias-state-warn-primary":"#fede5d","--dsw-alias-state-warn-secondary":"#ffcc00","--dsw-alias-state-warn-tertiary":"#49413b","--dsw-alias-bg-layer-4":"#444251","--dsw-alias-bg-l1":"#3c3949","--dsw-alias-bg-l2":"#514f5d","--dsw-alias-label-error":"#fe7c85","--dsw-alias-label-quaternary":"#97959e","--dsw-alias-fill-tsp-secondary":"rgba(255, 255, 255, 0.05)","--dsw-alias-separator-primary":"#494655","--dsw-menu-surface-fill":"rgba(50, 47, 64, 0.86)","--dsw-specific-menu":"rgba(50, 47, 64, 0.94)","--dsw-specific-sidebar-fill":"#241b2f","--dsw-specific-sidebar-tint":"rgba(36, 27, 47, 0.9)","--dsw-specific-sidebar-wash-top":"rgba(70, 55, 94, 0.14)","--dsw-specific-sidebar-wash-top-clear":"rgba(70, 55, 94, 0)","--dsw-specific-sidebar-wash-bottom":"rgba(156, 81, 142, 0.1)","--dsw-specific-sidebar-wash-bottom-clear":"rgba(156, 81, 142, 0)","--dsw-specific-sidebar-nav-item-active":"#4d2c55","--dsw-specific-sidebar-nav-item-active-accent":"#36f9f6","--dsw-specific-sidebar-right-flash":"#ff7edb","--dsw-specific-sidebar-glass-fill":"rgb(255 255 255 / 0.14)","--dsw-specific-sidebar-glass-hover":"rgb(255 255 255 / 0.2)","--dsw-specific-sidebar-glass-collapsed-fill":"transparent","--dsw-specific-sidebar-glass-collapsed-hover":"rgba(255, 126, 219, 0.1)","--dsw-specific-bubble":"#3d2748","--dsw-specific-bubble-highlight":"#5e3b60","--dsw-specific-file-upload-track":"rgba(255, 255, 255, 0.08)","--dsw-specific-guide-hero":"#403d4d","--dsw-specific-input-major":"#2a2139","--dsw-specific-login-input":"#3c3949","--dsw-specific-selector":"#3c3949","--dsw-specific-tip":"#333041","--dsw-linear-gradient-think":"linear-gradient(180deg, #262335 20.19%, rgba(38, 35, 53, 0) 100%)","--dsw-linear-think-select":"linear-gradient(180deg, #3c3949 20.19%, rgba(60, 57, 73, 0) 100%)","--dsw-alias-onboarding-accent":"#ff7edb","--dsw-gradient-onboarding-violet-stops":"#584779 33.102%, #614d85 50.954%, #ffa5e6 85.326%, #584779","--dsw-gradient-onboarding-blue-stops":"#ff7edb 18.75%, #9b5de5 51.78%, #be96ee 86.252%, #ff7edb","--dsw-gradient-onboarding-cyan-stops":"#72f1b8 21.154%, #36f9f6 50.954%, #7cfbf9 85.326%, #72f1b8","--dsw-alias-onboarding-card-fill":"rgba(50, 47, 64, 0.8)","--dsw-alias-onboarding-secondary-fill":"#322f40","--dsw-alias-onboarding-checkbox-border":"rgba(255, 255, 255, 0.26)","--shiki-foreground":"#ffffff","--shiki-background":"#2e2740","--shiki-token-constant":"#f97e72","--shiki-token-string":"#ff8b39","--shiki-token-comment":"#848bbd","--shiki-token-keyword":"#fede5d","--shiki-token-parameter":"#ff7edb","--shiki-token-function":"#36f9f6","--shiki-token-string-expression":"#ff8b39","--shiki-token-punctuation":"#b6b1b1","--shiki-token-link":"#36f9f6","--dsw-shadow-lv1":"0 0 12px 0 rgba(255, 126, 219, 0.3)","--dsw-shadow-lv1-blur":"0 0 24px 0 rgba(54, 249, 246, 0.22)","--dsw-shadow-lv2":"0 0 18px 0 rgba(255, 126, 219, 0.3), 0 0 36px 0 rgba(54, 249, 246, 0.22)","--dsw-shadow-lv3":"0 0 0 1px rgba(255, 126, 219, 0.72), 0 0 20px 0 rgba(255, 126, 219, 0.3), 0 0 44px 0 rgba(54, 249, 246, 0.22)"},"swatch":["#262335","#241b2f","#fede5d","#36f9f6","#ff8b39","#ff7edb"]},{"id":"synthwave-blues","label":"SynthWave '84 Blues","scheme":"dark","glow":null,"tokens":{"--dsw-alias-bg-base":"#002335","--dsw-alias-bg-layer-1":"#0e2f40","--dsw-alias-bg-layer-2":"#1a3949","--dsw-alias-bg-layer-3":"#244251","--dsw-alias-bg-overlay":"#334f5d","--dsw-alias-bg-module-platform":"#1a3949","--dsw-alias-bg-multi-select":"#083745","--dsw-alias-bg-document-preview":"#0b2d3e","--dsw-alias-bg-document-selection":"rgba(76, 233, 217, 0.3)","--dsw-alias-bg-presentation-stage":"#000000","--dsw-alias-bg-skeleton":"rgba(255, 255, 255, 0.08)","--dsw-alias-bg-mask-1":"rgba(0, 0, 0, 0.5)","--dsw-alias-bg-mask-2":"rgba(0, 0, 0, 0.2)","--dsw-alias-bg-mask-3":"rgba(0, 0, 0, 0.48)","--dsw-alias-bg-mask-drop":"rgba(14, 47, 64, 0.78)","--dsw-alias-bg-mask-photo":"rgba(0, 0, 0, 0.88)","--dsw-alias-border-l1":"#1a3949","--dsw-alias-border-l2":"#294655","--dsw-alias-border-l2-darkmode-thin":"#294655","--dsw-alias-border-l3":"#385361","--dsw-alias-border-l4":"#4d6572","--dsw-alias-border-selected":"#4ce9d9","--dsw-alias-border-inverted":"rgba(255, 255, 255, 0.06)","--dsw-alias-border-inverted2":"rgba(255, 255, 255, 0.08)","--dsw-alias-brand-primary":"#004d85","--dsw-alias-brand-primary-invert":"#004d85","--dsw-alias-brand-primary-new-colorprimary-new-color":"#4ce9d9","--dsw-alias-brand-text":"#ffffff","--dsw-alias-appearance-selected-border":"#4ce9d9","--dsw-alias-appearance-selected-fill":"#0c434f","--dsw-alias-button-primary-fill":"#004d85","--dsw-alias-button-primary-hover":"#26699e","--dsw-alias-button-primary-dimmed":"#003557","--dsw-alias-button-contrast-fill":"#004d85","--dsw-alias-button-elevated-fill":"#0e2f40","--dsw-alias-button-floating-fill":"#1a3949","--dsw-alias-button-floating-hover":"#244251","--dsw-alias-button-ghost-active-border":"#4ce9d9","--dsw-alias-button-ghost-active-fill":"#0c434f","--dsw-alias-button-ghost-active-hover":"#145660","--dsw-alias-button-info-fill":"#0093ce","--dsw-alias-button-info-hover":"#27a8e0","--dsw-alias-button-tool-bar-fill":"rgba(84, 85, 87, 0.5)","--dsw-alias-button-tool-bar-fill-invisible":"rgba(31, 31, 31, 0.36)","--dsw-alias-button-tool-bar-hover":"rgba(84, 85, 87, 0.6)","--dsw-alias-interactive-bg-hover":"rgba(76, 233, 217, 0.1)","--dsw-alias-interactive-bg-active":"rgba(76, 233, 217, 0.16)","--dsw-alias-interactive-bg-hover-accent":"rgba(126, 208, 255, 0.24)","--dsw-alias-interactive-bg-hover-danger":"rgba(255, 122, 138, 0.1)","--dsw-alias-interactive-bg-hover-solid":"#143545","--dsw-alias-switch-thumb":"#ffffff","--dsw-alias-card-fill":"#1a3949","--dsw-alias-card-fill-hover":"#244251","--dsw-alias-card-tile-fill":"rgba(255, 255, 255, 0.05)","--dsw-alias-chart-messages":"#4ce9d9","--dsw-alias-chart-system":"#a8b4ba","--dsw-alias-chart-tools":"#004d85","--dsw-alias-trajectory-accent":"#7ed0ff","--dsw-alias-turn-trigger-bg":"#1a3949","--dsw-alias-turn-trigger-bg-hover":"rgba(76, 233, 217, 0.1)","--dsw-alias-code-diff-added":"rgba(114, 241, 184, 0.14)","--dsw-alias-code-diff-deleted":"rgba(255, 122, 138, 0.12)","--dsw-alias-file-diff-added-bg":"#12444a","--dsw-alias-file-diff-added-gutter":"#0a3641","--dsw-alias-file-diff-added-marker":"#72f1b8","--dsw-alias-file-diff-deleted-bg":"#293143","--dsw-alias-file-diff-deleted-gutter":"#172b3d","--dsw-alias-file-diff-deleted-marker":"#e38288","--dsw-alias-hovercard-bg":"#0d0718","--dsw-alias-hovercard-label-primary":"#ffffff","--dsw-alias-hovercard-label-secondary":"#d8faf7","--dsw-alias-hovercard-label-tertiary":"#b4f6ef","--dsw-alias-hovercard-state-done":"#d0b0ff","--dsw-alias-hovercard-state-error":"#ff8e9c","--dsw-alias-toast-bg":"#004d85","--dsw-alias-toast-label":"#ffffff","--dsw-alias-toast-action":"#d1dfe9","--dsw-alias-tooltip-bg":"#0d0718","--dsw-alias-tooltip-key-bg":"#393442","--dsw-alias-tooltip-label":"#ffffff","--dsw-alias-illustration-background":"#082a3b","--dsw-alias-illustration-backing":"#244251","--dsw-alias-illustration-detail":"#425c6a","--dsw-alias-illustration-surface":"#0f3041","--dsw-alias-illustration-inset":"#0f3041","--dsw-alias-illustration-shadow":"#0f3041","--dsw-alias-json-tree-hover":"rgba(255, 255, 255, 0.045)","--dsw-alias-json-tree-icon":"#a8b4ba","--dsw-alias-json-tree-keyword":"#fede5d","--dsw-alias-json-tree-number":"#f97e72","--dsw-alias-json-tree-property":"#7ed0ff","--dsw-alias-json-tree-punctuation":"#b6b1b1","--dsw-alias-json-tree-string":"#ff8b39","--dsw-alias-label-primary":"#ffffff","--dsw-alias-label-primary-bluish":"#dffbf8","--dsw-alias-label-primary-dimmed":"#e6e9eb","--dsw-alias-label-primary-foreground":"#ffffff","--dsw-alias-label-primary-inverted":"#ffffff","--dsw-alias-label-secondary":"#ccd3d7","--dsw-alias-label-tertiary":"#a8b4ba","--dsw-alias-label-caption":"#85959e","--dsw-alias-label-dimmed":"#47616e","--dsw-alias-label-document-preview":"#ccd3d7","--dsw-alias-label-on-color":"#ffffff","--dsw-alias-label-shimmer":"rgba(255, 255, 255, 0.3)","--dsw-alias-label-deep-diving":"#4ce9d9","--dsw-alias-label-deep-diving-shimmer":"#7ed0ff","--dsw-alias-link":"#7ed0ff","--dsw-alias-markdown-citation":"#083745","--dsw-alias-markdown-code-block":"#042a3d","--dsw-alias-markdown-code-block-banner":"#0a3045","--dsw-alias-markdown-code-segment-selected":"#0e2f40","--dsw-alias-markdown-code-segment-unselected":"#042a3d","--dsw-alias-markdown-inline-code":"#082c40","--dsw-alias-markdown-placeholder":"#082a3b","--dsw-alias-markdown-tag":"#082c40","--dsw-alias-menu-group-header-fill":"rgba(26, 57, 73, 0.94)","--dsw-alias-menu-icon":"#ccd3d7","--dsw-alias-scrollbar-bg-l1":"#145660","--dsw-alias-scrollbar-bg-l2":"#186269","--dsw-alias-scrollbar-hover-l1":"#20767a","--dsw-alias-scrollbar-hover-l2":"#248284","--dsw-alias-state-business-primary":"#4ce9d9","--dsw-alias-state-business-tertiary":"#0c434f","--dsw-alias-state-done-primary":"#b685ff","--dsw-alias-state-error-primary":"#e38288","--dsw-alias-state-error-secondary":"#ff7a8a","--dsw-alias-state-idle-primary":"#334f5d","--dsw-alias-state-success-primary":"#72f1b8","--dsw-alias-state-success-secondary":"#4ce9d9","--dsw-alias-state-success-tertiary":"#12444a","--dsw-alias-state-warn-label":"#fede5d","--dsw-alias-state-warn-primary":"#fede5d","--dsw-alias-state-warn-secondary":"#ffd940","--dsw-alias-state-warn-tertiary":"#29413b","--dsw-alias-bg-layer-4":"#244251","--dsw-alias-bg-l1":"#1a3949","--dsw-alias-bg-l2":"#334f5d","--dsw-alias-label-error":"#e38288","--dsw-alias-label-quaternary":"#85959e","--dsw-alias-fill-tsp-secondary":"rgba(255, 255, 255, 0.05)","--dsw-alias-separator-primary":"#294655","--dsw-menu-surface-fill":"rgba(14, 47, 64, 0.86)","--dsw-specific-menu":"rgba(14, 47, 64, 0.94)","--dsw-specific-sidebar-fill":"#001b2f","--dsw-specific-sidebar-tint":"rgba(0, 27, 47, 0.9)","--dsw-specific-sidebar-wash-top":"rgba(0, 55, 94, 0.14)","--dsw-specific-sidebar-wash-top-clear":"rgba(0, 55, 94, 0)","--dsw-specific-sidebar-wash-bottom":"rgba(42, 140, 141, 0.1)","--dsw-specific-sidebar-wash-bottom-clear":"rgba(42, 140, 141, 0)","--dsw-specific-sidebar-nav-item-active":"#0a3350","--dsw-specific-sidebar-nav-item-active-accent":"#7ed0ff","--dsw-specific-sidebar-right-flash":"#4ce9d9","--dsw-specific-sidebar-glass-fill":"rgb(255 255 255 / 0.14)","--dsw-specific-sidebar-glass-hover":"rgb(255 255 255 / 0.2)","--dsw-specific-sidebar-glass-collapsed-fill":"transparent","--dsw-specific-sidebar-glass-collapsed-hover":"rgba(76, 233, 217, 0.1)","--dsw-specific-bubble":"#06384f","--dsw-specific-bubble-highlight":"#114f59","--dsw-specific-file-upload-track":"rgba(255, 255, 255, 0.08)","--dsw-specific-guide-hero":"#1f3d4d","--dsw-specific-input-major":"#002139","--dsw-specific-login-input":"#1a3949","--dsw-specific-selector":"#1a3949","--dsw-specific-tip":"#0f3041","--dsw-linear-gradient-think":"linear-gradient(180deg, #002335 20.19%, rgba(0, 35, 53, 0) 100%)","--dsw-linear-think-select":"linear-gradient(180deg, #1a3949 20.19%, rgba(26, 57, 73, 0) 100%)","--dsw-alias-onboarding-accent":"#4ce9d9","--dsw-gradient-onboarding-violet-stops":"#004779 33.102%, #004d85 50.954%, #82f0e4 85.326%, #004779","--dsw-gradient-onboarding-blue-stops":"#4ce9d9 18.75%, #0093ce 51.78%, #59b9df 86.252%, #4ce9d9","--dsw-gradient-onboarding-cyan-stops":"#72f1b8 21.154%, #4ce9d9 50.954%, #8bf1e6 85.326%, #72f1b8","--dsw-alias-onboarding-card-fill":"rgba(14, 47, 64, 0.8)","--dsw-alias-onboarding-secondary-fill":"#0e2f40","--dsw-alias-onboarding-checkbox-border":"rgba(255, 255, 255, 0.2)","--shiki-foreground":"#ffffff","--shiki-background":"#042a3d","--shiki-token-constant":"#f97e72","--shiki-token-string":"#ff8b39","--shiki-token-comment":"#848bbd","--shiki-token-keyword":"#fede5d","--shiki-token-parameter":"#7ed0ff","--shiki-token-function":"#36f9f6","--shiki-token-string-expression":"#ff8b39","--shiki-token-punctuation":"#b6b1b1","--shiki-token-link":"#7ed0ff"},"swatch":["#002335","#001b2f","#fede5d","#36f9f6","#ff8b39","#004d85"]},{"id":"synthwave-epic","label":"Synthwave x Fluoromachine & epic animations","scheme":"dark","glow":null,"tokens":{"--dsw-alias-bg-base":"#262335","--dsw-alias-bg-layer-1":"#322f40","--dsw-alias-bg-layer-2":"#3c3949","--dsw-alias-bg-layer-3":"#444251","--dsw-alias-bg-overlay":"#514f5d","--dsw-alias-bg-module-platform":"#3c3949","--dsw-alias-bg-multi-select":"#3b223f","--dsw-alias-bg-document-preview":"#302d3e","--dsw-alias-bg-document-selection":"rgba(252, 25, 154, 0.3)","--dsw-alias-bg-presentation-stage":"#000000","--dsw-alias-bg-skeleton":"rgba(255, 255, 255, 0.08)","--dsw-alias-bg-mask-1":"rgba(0, 0, 0, 0.5)","--dsw-alias-bg-mask-2":"rgba(0, 0, 0, 0.2)","--dsw-alias-bg-mask-3":"rgba(0, 0, 0, 0.48)","--dsw-alias-bg-mask-drop":"rgba(50, 47, 64, 0.78)","--dsw-alias-bg-mask-photo":"rgba(0, 0, 0, 0.88)","--dsw-alias-border-l1":"#3c3949","--dsw-alias-border-l2":"#494655","--dsw-alias-border-l2-darkmode-thin":"#494655","--dsw-alias-border-l3":"#565361","--dsw-alias-border-l4":"#676572","--dsw-alias-border-selected":"#fc199a","--dsw-alias-border-inverted":"rgba(255, 255, 255, 0.06)","--dsw-alias-border-inverted2":"rgba(255, 255, 255, 0.08)","--dsw-alias-brand-primary":"#8a2dc0","--dsw-alias-brand-primary-invert":"#8a2dc0","--dsw-alias-brand-primary-new-colorprimary-new-color":"#fc199a","--dsw-alias-brand-text":"#ffffff","--dsw-alias-appearance-selected-border":"#fc199a","--dsw-alias-appearance-selected-fill":"#482145","--dsw-alias-button-primary-fill":"#8a2dc0","--dsw-alias-button-primary-hover":"#9d48cd","--dsw-alias-button-primary-dimmed":"#50276f","--dsw-alias-button-contrast-fill":"#8a2dc0","--dsw-alias-button-elevated-fill":"#322f40","--dsw-alias-button-floating-fill":"#3c3949","--dsw-alias-button-floating-hover":"#444251","--dsw-alias-button-ghost-active-border":"#fc199a","--dsw-alias-button-ghost-active-fill":"#482145","--dsw-alias-button-ghost-active-hover":"#5e204f","--dsw-alias-button-info-fill":"#9165f6","--dsw-alias-button-info-hover":"#a681ff","--dsw-alias-button-tool-bar-fill":"rgba(84, 85, 87, 0.5)","--dsw-alias-button-tool-bar-fill-invisible":"rgba(31, 31, 31, 0.36)","--dsw-alias-button-tool-bar-hover":"rgba(84, 85, 87, 0.6)","--dsw-alias-interactive-bg-hover":"rgba(252, 25, 154, 0.1)","--dsw-alias-interactive-bg-active":"rgba(252, 25, 154, 0.16)","--dsw-alias-interactive-bg-hover-accent":"rgba(97, 226, 255, 0.24)","--dsw-alias-interactive-bg-hover-danger":"rgba(255, 92, 138, 0.1)","--dsw-alias-interactive-bg-hover-solid":"#373545","--dsw-alias-switch-thumb":"#ffffff","--dsw-alias-card-fill":"#3c3949","--dsw-alias-card-fill-hover":"#444251","--dsw-alias-card-tile-fill":"rgba(255, 255, 255, 0.05)","--dsw-alias-chart-messages":"#fd74c2","--dsw-alias-chart-system":"#b5b4ba","--dsw-alias-chart-tools":"#8a2dc0","--dsw-alias-trajectory-accent":"#61e2ff","--dsw-alias-turn-trigger-bg":"#3c3949","--dsw-alias-turn-trigger-bg-hover":"rgba(252, 25, 154, 0.1)","--dsw-alias-code-diff-added":"rgba(54, 249, 246, 0.14)","--dsw-alias-code-diff-deleted":"rgba(255, 92, 138, 0.12)","--dsw-alias-file-diff-added-bg":"#294554","--dsw-alias-file-diff-added-gutter":"#273646","--dsw-alias-file-diff-added-marker":"#36f9f6","--dsw-alias-file-diff-deleted-bg":"#492c43","--dsw-alias-file-diff-deleted-gutter":"#3a283d","--dsw-alias-file-diff-deleted-marker":"#fc7d8b","--dsw-alias-hovercard-bg":"#0d0718","--dsw-alias-hovercard-label-primary":"#ffffff","--dsw-alias-hovercard-label-secondary":"#fecce9","--dsw-alias-hovercard-label-tertiary":"#fe9ed5","--dsw-alias-hovercard-state-done":"#d7b4ff","--dsw-alias-hovercard-state-error":"#ff749c","--dsw-alias-toast-bg":"#8a2dc0","--dsw-alias-toast-label":"#ffffff","--dsw-alias-toast-action":"#ead9f4","--dsw-alias-tooltip-bg":"#0d0718","--dsw-alias-tooltip-key-bg":"#393442","--dsw-alias-tooltip-label":"#ffffff","--dsw-alias-illustration-background":"#2d2a3b","--dsw-alias-illustration-backing":"#444251","--dsw-alias-illustration-detail":"#5e5c6a","--dsw-alias-illustration-surface":"#333041","--dsw-alias-illustration-inset":"#333041","--dsw-alias-illustration-shadow":"#333041","--dsw-alias-json-tree-hover":"rgba(255, 255, 255, 0.045)","--dsw-alias-json-tree-icon":"#b5b4ba","--dsw-alias-json-tree-keyword":"#f92aad","--dsw-alias-json-tree-number":"#c084fc","--dsw-alias-json-tree-property":"#61e2ff","--dsw-alias-json-tree-punctuation":"#b6b1b1","--dsw-alias-json-tree-string":"#b57bff","--dsw-alias-label-primary":"#ffffff","--dsw-alias-label-primary-bluish":"#fed6ed","--dsw-alias-label-primary-dimmed":"#e9e9eb","--dsw-alias-label-primary-foreground":"#ffffff","--dsw-alias-label-primary-inverted":"#ffffff","--dsw-alias-label-secondary":"#d4d3d7","--dsw-alias-label-tertiary":"#b5b4ba","--dsw-alias-label-caption":"#97959e","--dsw-alias-label-dimmed":"#63616e","--dsw-alias-label-document-preview":"#d4d3d7","--dsw-alias-label-on-color":"#ffffff","--dsw-alias-label-shimmer":"rgba(255, 255, 255, 0.3)","--dsw-alias-label-deep-diving":"#fd74c2","--dsw-alias-label-deep-diving-shimmer":"#61e2ff","--dsw-alias-link":"#fd74c2","--dsw-alias-markdown-citation":"#3b223f","--dsw-alias-markdown-code-block":"#2e2740","--dsw-alias-markdown-code-block-banner":"#372c4a","--dsw-alias-markdown-code-segment-selected":"#322f40","--dsw-alias-markdown-code-segment-unselected":"#2e2740","--dsw-alias-markdown-inline-code":"#33283f","--dsw-alias-markdown-placeholder":"#2d2a3b","--dsw-alias-markdown-tag":"#33283f","--dsw-alias-menu-group-header-fill":"rgba(60, 57, 73, 0.94)","--dsw-alias-menu-icon":"#d4d3d7","--dsw-alias-scrollbar-bg-l1":"#5e204f","--dsw-alias-scrollbar-bg-l2":"#6a2055","--dsw-alias-scrollbar-hover-l1":"#801f5f","--dsw-alias-scrollbar-hover-l2":"#8d1e65","--dsw-alias-state-business-primary":"#fd74c2","--dsw-alias-state-business-tertiary":"#482145","--dsw-alias-state-done-primary":"#c28cff","--dsw-alias-state-error-primary":"#fc7d8b","--dsw-alias-state-error-secondary":"#ff5c8a","--dsw-alias-state-idle-primary":"#514f5d","--dsw-alias-state-success-primary":"#36f9f6","--dsw-alias-state-success-secondary":"#61e2ff","--dsw-alias-state-success-tertiary":"#294554","--dsw-alias-state-warn-label":"#ffcc00","--dsw-alias-state-warn-primary":"#ffcc00","--dsw-alias-state-warn-secondary":"#ffd866","--dsw-alias-state-warn-tertiary":"#493e2d","--dsw-alias-bg-layer-4":"#444251","--dsw-alias-bg-l1":"#3c3949","--dsw-alias-bg-l2":"#514f5d","--dsw-alias-label-error":"#fc7d8b","--dsw-alias-label-quaternary":"#97959e","--dsw-alias-fill-tsp-secondary":"rgba(255, 255, 255, 0.05)","--dsw-alias-separator-primary":"#494655","--dsw-menu-surface-fill":"rgba(50, 47, 64, 0.86)","--dsw-specific-menu":"rgba(50, 47, 64, 0.94)","--dsw-specific-sidebar-fill":"#241b2f","--dsw-specific-sidebar-tint":"rgba(36, 27, 47, 0.9)","--dsw-specific-sidebar-wash-top":"rgba(92, 37, 127, 0.14)","--dsw-specific-sidebar-wash-top-clear":"rgba(92, 37, 127, 0)","--dsw-specific-sidebar-wash-bottom":"rgba(155, 26, 106, 0.1)","--dsw-specific-sidebar-wash-bottom-clear":"rgba(155, 26, 106, 0)","--dsw-specific-sidebar-nav-item-active":"#3a2458","--dsw-specific-sidebar-nav-item-active-accent":"#61e2ff","--dsw-specific-sidebar-right-flash":"#fc199a","--dsw-specific-sidebar-glass-fill":"rgb(255 255 255 / 0.14)","--dsw-specific-sidebar-glass-hover":"rgb(255 255 255 / 0.2)","--dsw-specific-sidebar-glass-collapsed-fill":"transparent","--dsw-specific-sidebar-glass-collapsed-hover":"rgba(252, 25, 154, 0.1)","--dsw-specific-bubble":"#3a234f","--dsw-specific-bubble-highlight":"#55214b","--dsw-specific-file-upload-track":"rgba(255, 255, 255, 0.08)","--dsw-specific-guide-hero":"#403d4d","--dsw-specific-input-major":"#2a2139","--dsw-specific-login-input":"#3c3949","--dsw-specific-selector":"#3c3949","--dsw-specific-tip":"#333041","--dsw-linear-gradient-think":"linear-gradient(180deg, #262335 20.19%, rgba(38, 35, 53, 0) 100%)","--dsw-linear-think-select":"linear-gradient(180deg, #3c3949 20.19%, rgba(60, 57, 73, 0) 100%)","--dsw-alias-onboarding-accent":"#fc199a","--dsw-gradient-onboarding-violet-stops":"#7b2cab 33.102%, #8a2dc0 50.954%, #fd5eb8 85.326%, #7b2cab","--dsw-gradient-onboarding-blue-stops":"#fc199a 18.75%, #9165f6 51.78%, #b89bf9 86.252%, #fc199a","--dsw-gradient-onboarding-cyan-stops":"#36f9f6 21.154%, #61e2ff 50.954%, #98ecff 85.326%, #36f9f6","--dsw-alias-onboarding-card-fill":"rgba(50, 47, 64, 0.8)","--dsw-alias-onboarding-secondary-fill":"#322f40","--dsw-alias-onboarding-checkbox-border":"rgba(255, 255, 255, 0.2)","--shiki-foreground":"#ffffff","--shiki-background":"#2e2740","--shiki-token-constant":"#c084fc","--shiki-token-string":"#b57bff","--shiki-token-comment":"#7c86d6","--shiki-token-keyword":"#f92aad","--shiki-token-parameter":"#61e2ff","--shiki-token-function":"#36f9f6","--shiki-token-string-expression":"#b57bff","--shiki-token-punctuation":"#b6b1b1","--shiki-token-link":"#fd74c2"},"swatch":["#262335","#241b2f","#f92aad","#36f9f6","#b57bff","#8a2dc0"]}];

    var THEME_BY_ID = {};
    var GLOW_THEMES = {};
    THEMES.forEach(function (item) {
      THEME_BY_ID[item.id] = item;
      if (item.glow) GLOW_THEMES[item.id] = item.glow;
    });

    /* ------------------------------------------------------------------ *
     * Storage helpers (shared family key coordinates with other theme packs)
     * ------------------------------------------------------------------ */

    function readKey(key) {
      try {
        if (typeof window === 'undefined' || !window.localStorage) return null;
        return window.localStorage.getItem(key);
      } catch (error) {
        return null;
      }
    }

    function writeKey(key, value) {
      try {
        if (typeof window === 'undefined' || !window.localStorage) return;
        window.localStorage.setItem(key, value);
      } catch (error) { /* storage unavailable: the choice lasts for this page only */ }
    }

    function readFamily() { return readKey(FAMILY_KEY); }
    function writeFamily(value) { writeKey(FAMILY_KEY, value); }
    function writeSaved(value) { writeKey(STORAGE_KEY, value); }
    function writeResume(value) { writeKey(RESUME_KEY, value); }

    function builtin(id) { return id === 'system' || id === 'light' || id === 'dark'; }
    function isOurTheme(id) {
      return typeof id === 'string' && id.indexOf(THEME_PREFIX) === 0 && !!THEME_BY_ID[id];
    }
    function familyOfTheme(id) {
      if (typeof id !== 'string') return null;
      if (id.indexOf('rainglow-') === 0) return 'dsh-theme-rainglow';
      if (id.indexOf('synthwave-') === 0) return FAMILY_ID;
      return null;
    }

    /* ------------------------------------------------------------------ *
     * Locale dictionaries
     * ------------------------------------------------------------------ */

    var DICT_EN = {
      title: 'Synthwave themes',
      description: 'Six dark neon palettes from the Synthwave family: Fluoromachine, SynthWave \'84, Blues, epic animations, plus two Neon Glow variants. Click a card to switch instantly; your choice is saved on this device.',
      gridAria: 'Synthwave theme cards',
      currentLabel: 'Current:',
      currentFollow: 'System appearance',
      currentLight: 'Light',
      currentDark: 'Dark',
      currentOther: 'Custom theme',
      classicBadge: 'Classic',
      glowBadge: 'Neon Glow',
      activeHint: 'Active',
      builtinLabel: 'Built-in appearance:',
      followSystem: 'Follow system',
      light: 'Light',
      dark: 'Dark',
      footer: 'Click a card to apply · stays visible for quick comparison · saved on this device',
    };
    var DICT_ZH = {
      title: 'Synthwave 主题',
      description: '来自 Synthwave 家族的 6 款暗色霓虹配色：Fluoromachine、SynthWave \'84、Blues、epic animations，以及 2 款霓虹发光变体。点击卡片即时换肤，选择保存在本机。',
      gridAria: 'Synthwave 主题卡片',
      currentLabel: '当前：',
      currentFollow: '跟随系统外观',
      currentLight: '浅色',
      currentDark: '深色',
      currentOther: '其他自定义主题',
      classicBadge: '原版',
      glowBadge: '霓虹发光',
      activeHint: '当前',
      builtinLabel: '内置外观：',
      followSystem: '跟随系统',
      light: '浅色',
      dark: '深色',
      footer: '点击卡片即时换肤 · 卡片常驻方便连续对比 · 选择保存在本机，启动时自动恢复',
    };

    /* ------------------------------------------------------------------ *
     * Styles: settings row + neon glow layer (only active with a glow theme)
     * ------------------------------------------------------------------ */

    var CSS = [
      '.syn-row{padding:16px 0;border-bottom:0.5px solid var(--dsw-alias-border-l2);}',
      '.syn-head{display:flex;align-items:flex-start;justify-content:space-between;gap:24px;}',
      '.syn-title{font-size:14px;line-height:20px;color:var(--dsw-alias-label-primary);}',
      '.syn-desc{margin-top:4px;color:var(--dsw-alias-label-secondary);font-size:12px;line-height:18px;}',
      '.syn-current{flex:0 0 auto;display:inline-flex;align-items:center;gap:4px;max-width:300px;height:28px;padding:0 10px;border-radius:999px;border:0.5px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-2);font-size:12px;color:var(--dsw-alias-label-secondary);}',
      '.syn-current-name{color:var(--dsw-alias-state-business-primary);font-weight:500;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}',
      '.syn-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin-top:12px;}',
      '.syn-card{display:flex;flex-direction:column;gap:8px;padding:8px;border-radius:10px;border:0.5px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);text-align:left;cursor:pointer;min-width:0;}',
      '.syn-card:hover{background:var(--dsw-alias-interactive-bg-hover);}',
      '.syn-card:focus-visible,.syn-builtin-btn:focus-visible{outline:2px solid var(--dsw-alias-state-business-primary);outline-offset:1px;}',
      '.syn-card.is-selected{border-color:var(--dsw-alias-border-selected);background:var(--dsw-alias-state-business-tertiary);box-shadow:0 0 0 1px var(--dsw-alias-border-selected);}',
      '.syn-preview{position:relative;display:flex;gap:6px;height:38px;border-radius:6px;border:0.5px solid var(--dsw-alias-border-l2);overflow:hidden;padding:8px 8px 8px 30px;align-items:center;}',
      '.syn-preview-side{position:absolute;left:0;top:0;bottom:0;width:20px;}',
      '.syn-preview-bars{display:inline-flex;gap:4px;align-items:center;}',
      '.syn-preview-bars i{display:block;width:14px;height:6px;border-radius:3px;}',
      '.syn-card-meta{display:flex;flex-direction:column;gap:4px;min-width:0;}',
      '.syn-card-name{font-size:13px;line-height:18px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;overflow-wrap:anywhere;}',
      '.syn-card-tags{display:flex;flex-wrap:wrap;gap:4px;align-items:center;}',
      '.syn-badge{font-size:11px;line-height:16px;padding:0 6px;border-radius:999px;border:0.5px solid var(--dsw-alias-border-l2);color:var(--dsw-alias-label-secondary);}',
      '.syn-badge-glow{color:var(--dsw-alias-state-business-primary);border-color:var(--dsw-alias-border-selected);}',
      '.syn-badge-current{background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-state-business-primary);border-color:transparent;}',
      '.syn-builtin{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin-top:10px;font-size:12px;color:var(--dsw-alias-label-tertiary);}',
      '.syn-builtin-btn{height:26px;padding:0 10px;border-radius:999px;border:0.5px solid var(--dsw-alias-border-l2);background:transparent;color:var(--dsw-alias-label-primary);font-size:12px;cursor:pointer;}',
      '.syn-builtin-btn:hover{background:var(--dsw-alias-interactive-bg-hover);}',
      '.syn-builtin-btn.is-current{border-color:var(--dsw-alias-border-selected);color:var(--dsw-alias-state-business-primary);}',
      '.syn-foot{margin-top:8px;font-size:11px;line-height:16px;color:var(--dsw-alias-label-tertiary);}',
      '@media (max-width:720px){.syn-head{flex-wrap:wrap;gap:8px;}}',
      '@media (max-width:520px){.syn-grid{grid-template-columns:1fr;}}',

      /* Neon glow layer: re-declare the host elevation variables with neon shadows while a glow variant is active.
       * Only the default stroke color lives on body, so per-element rebinds (menus, the transparent input trigger)
       * keep winning on their own elements through the inherited custom property. */
      'body[data-dsh-synthwave-glow]{--dsw-elevation-stroke-color:var(--dsh-synth-glow-stroke);}',
      'body[data-dsh-synthwave-glow],body[data-dsh-synthwave-glow] *{',
      '--dsw-elevation-stroke:0 0 0 0.5px var(--dsw-elevation-stroke-color);',
      '--dsw-elevation-panel:var(--dsw-elevation-stroke),0 0 14px var(--dsh-synth-glow-a),0 0 34px var(--dsh-synth-glow-b);',
      '--dsw-elevation-prominent:var(--dsw-elevation-stroke),0 0 10px var(--dsh-synth-glow-a),0 0 24px var(--dsh-synth-glow-a),0 0 48px var(--dsh-synth-glow-b);',
      '--dsw-elevation-soft:var(--dsw-elevation-stroke),0 0 18px var(--dsh-synth-glow-b),0 0 40px var(--dsh-synth-glow-a);',
      '}',
      'body[data-dsh-synthwave-glow="fluoromachine"]{--dsh-synth-glow-stroke:rgba(255,126,219,0.78);--dsh-synth-glow-a:rgba(252,25,154,0.30);--dsh-synth-glow-b:rgba(97,226,255,0.22);}',
      'body[data-dsh-synthwave-glow="synthwave84"]{--dsh-synth-glow-stroke:rgba(255,126,219,0.78);--dsh-synth-glow-a:rgba(255,126,219,0.30);--dsh-synth-glow-b:rgba(54,249,246,0.20);}',
      'body[data-dsh-synthwave-glow] [data-chat-flow-kind="assistant-step"] h1,body[data-dsh-synthwave-glow] [data-chat-flow-kind="assistant-step"] h2,body[data-dsh-synthwave-glow] [data-chat-flow-kind="assistant-step"] h3{text-shadow:0 0 14px var(--dsh-synth-glow-a),0 0 2px var(--dsh-synth-glow-b);}',
      'body[data-dsh-synthwave-glow] [data-chat-flow-kind="assistant-step"] a{text-shadow:0 0 10px var(--dsh-synth-glow-b);}',
    ].join('');

    function installCss() {
      if (typeof document === 'undefined' || !document.head) return function () {};
      var existing = document.getElementById(STYLE_ID);
      if (existing) existing.remove();
      var style = document.createElement('style');
      style.id = STYLE_ID;
      style.textContent = CSS;
      document.head.appendChild(style);
      return function () { if (style.parentNode) style.parentNode.removeChild(style); };
    }

    function syncGlow(snapshot) {
      if (typeof document === 'undefined' || !document.body) return;
      var glow = snapshot && GLOW_THEMES[snapshot.preference];
      if (glow) document.body.setAttribute(GLOW_ATTR, glow);
      else if (document.body.hasAttribute(GLOW_ATTR)) document.body.removeAttribute(GLOW_ATTR);
    }

    /* ------------------------------------------------------------------ *
     * Settings row: six always-visible theme cards
     * ------------------------------------------------------------------ */

    function builtinLabel(t, preference) {
      if (preference === 'system') return t('currentFollow');
      if (preference === 'light') return t('currentLight');
      if (preference === 'dark') return t('currentDark');
      return t('currentOther');
    }

    function SynthwaveRow(props) {
      var t = props.t;
      var preference = props.useTheme(function (snapshot) { return snapshot.preference; });
      var activeTheme = THEME_BY_ID[preference];
      var currentLabel = activeTheme ? activeTheme.label : builtinLabel(t, preference);

      var builtins = [
        { id: 'system', label: t('followSystem') },
        { id: 'light', label: t('light') },
        { id: 'dark', label: t('dark') },
      ];

      return h('div', { className: 'syn-row' },
        h('div', { className: 'syn-head' },
          h('div', null,
            h('div', { className: 'syn-title' }, t('title')),
            h('div', { className: 'syn-desc' }, t('description'))
          ),
          h('div', { className: 'syn-current' },
            h('span', null, t('currentLabel')),
            h('span', { className: 'syn-current-name' }, currentLabel)
          )
        ),
        h('div', { className: 'syn-grid', role: 'group', 'aria-label': t('gridAria') }, THEMES.map(function (item) {
          var selected = preference === item.id;
          return h('button', {
            key: item.id,
            type: 'button',
            className: 'syn-card' + (selected ? ' is-selected' : ''),
            title: item.label,
            'aria-pressed': selected,
            onClick: function () { props.applyTheme(item.id); },
          },
            h('span', { className: 'syn-preview', style: { background: item.swatch[0] }, 'aria-hidden': true },
              h('span', { className: 'syn-preview-side', style: { background: item.swatch[1] } }),
              h('span', { className: 'syn-preview-bars' }, item.swatch.slice(2, 6).map(function (color, index) {
                return h('i', { key: index, style: { background: color } });
              }))
            ),
            h('span', { className: 'syn-card-meta' },
              h('span', { className: 'syn-card-name' }, item.label),
              h('span', { className: 'syn-card-tags' },
                item.glow
                  ? h('span', { className: 'syn-badge syn-badge-glow' }, t('glowBadge'))
                  : h('span', { className: 'syn-badge' }, t('classicBadge')),
                selected ? h('span', { className: 'syn-badge syn-badge-current' }, t('activeHint')) : null
              )
            )
          );
        })),
        h('div', { className: 'syn-builtin' },
          h('span', null, t('builtinLabel')),
          builtins.map(function (item) {
            return h('button', {
              key: item.id,
              type: 'button',
              className: 'syn-builtin-btn' + (preference === item.id ? ' is-current' : ''),
              'aria-pressed': preference === item.id,
              onClick: function () { props.applyPreference(item.id); },
            }, item.label);
          })
        ),
        h('div', { className: 'syn-foot' }, t('footer'))
      );
    }

    var DICTIONARIES = { zh: DICT_ZH, en: DICT_EN, ja: DICT_EN, es: DICT_EN, fr: DICT_EN, de: DICT_EN, ru: DICT_EN, pt: DICT_EN };

    /* ------------------------------------------------------------------ *
     * Plugin
     * ------------------------------------------------------------------ */

    return {
      name: 'synthwave-themes',
      inject: ['theme', 'slots', 'locale', 'configForms'],
      apply: function (ctx) {
        var theme = ctx.theme;
        var controller = null;

        ctx.effect(function () {
          return ctx.locale.register(LOCALE_NS, DICTIONARIES);
        }, 'synthwave-themes: dictionaries');

        ctx.effect(installCss, 'synthwave-themes: settings row styles');

        ctx.effect(function () {
          var previous = theme.getTheme().preference;
          var form = ctx.configForms.get('ui-theme');
          var saved = readKey(STORAGE_KEY);
          var desired = null;
          var initialised = false;
          var restoring = false;
          var changeSeq = 0;
          var adoptEchoPending = false;
          var adoptEchoTimer = null;
          var disposers = [];
          var offTheme = null;
          var offForm = null;

          /* Refuse to register anything when another plugin already owns one of our ids. */
          var taken = {};
          theme.getTheme().themes.forEach(function (item) { taken[item.id] = true; });
          var conflicts = THEMES.filter(function (item) { return taken[item.id]; }).map(function (item) { return item.id; });
          if (conflicts.length > 0) {
            throw new Error('dsh-theme-synthwave: theme id(s) already registered by another plugin: '
              + conflicts.slice(0, 3).join(', ') + (conflicts.length > 3 ? ' (+' + (conflicts.length - 3) + ' more)' : ''));
          }
          try {
            THEMES.forEach(function (item) {
              disposers.push(theme.register({ id: item.id, colorScheme: item.scheme, tokens: item.tokens }));
            });
          } catch (error) {
            for (var rollback = disposers.length - 1; rollback >= 0; rollback--) {
              try { disposers[rollback](); } catch (ignored) { /* keep unwinding */ }
            }
            throw error;
          }

          /* Decide what this pack should do on its first ready snapshot. null = stay passive. */
          function planFromForm() {
            var snap = form.getSnapshot();
            var fam = readFamily();
            /* Hot reload (or a very quick re-enable) right after this pack disposed while owning the theme. */
            if (fam !== FAMILY_ID && saved && isOurTheme(saved)) {
              var stamp = Number(readKey(RESUME_KEY) || 0);
              if (stamp > 0 && Date.now() - stamp < RESUME_WINDOW_MS) return saved;
            }
            if (fam === FAMILY_ID) {
              if (saved && isOurTheme(saved)) return saved;
              if (saved && builtin(saved)) return saved;
              return DEFAULT_THEME_ID;
            }
            if (fam) return null; /* built-in or another theme pack owns the theme: stay passive until a card is clicked */
            /* No family recorded yet (first run, or upgrading from the single-pack build). */
            if (saved && isOurTheme(saved)) return saved;
            if (saved && builtin(saved)) return saved;
            if (saved === null || saved === undefined) {
              var user = snap.user;
              var durable = snap.value && snap.value.preference;
              if (user && typeof user === 'object' && Object.prototype.hasOwnProperty.call(user, 'preference') && builtin(user.preference)) {
                return builtin(durable) ? durable : user.preference;
              }
              return DEFAULT_THEME_ID;
            }
            return null;
          }

          function applyChoice(target) {
            desired = target;
            if (isOurTheme(target)) { writeSaved(target); writeFamily(FAMILY_ID); writeResume(''); }
            else if (builtin(target)) { writeSaved(target); writeFamily('builtin'); }
            if (theme.getTheme().preference !== target) {
              try { theme.setTheme(target); } catch (error) { /* registered built-in or our theme */ }
            }
          }

          function syncFromForm() {
            if (restoring) return;
            var snap = form.getSnapshot();
            if (!initialised) {
              if (snap.status === 'loading') return;
              initialised = true;
              var plan = planFromForm();
              if (plan !== null) applyChoice(plan);
              else if (saved && (isOurTheme(saved) || builtin(saved))) desired = saved;
              return;
            }
            var current = theme.getTheme().preference;
            /* Re-assert a saved Synthwave theme only while this pack owns the active theme. */
            if (readFamily() === FAMILY_ID && desired && isOurTheme(desired)) {
              if (current !== desired) {
                try { theme.setTheme(desired); } catch (error) { /* our theme is registered */ }
              } else {
                /* The host snapshot changed while our third-party theme is still active. ThemeRuntime
                 * queues its own ui-theme writes (font size/family) and defers adopt() until they
                 * settle; that later adopt() resets the preference and emits theme/change WITHOUT
                 * another configForms notification. Remember the echo so the listener re-asserts. */
                adoptEchoPending = true;
                if (adoptEchoTimer) clearTimeout(adoptEchoTimer);
                adoptEchoTimer = setTimeout(function () { adoptEchoPending = false; adoptEchoTimer = null; }, RESUME_WINDOW_MS);
              }
              return;
            }
            /* Follow an externally changed built-in appearance when no pack owns the theme. */
            var durable = snap.value && snap.value.preference;
            var fam = readFamily();
            if (builtin(current) && builtin(durable) && durable === current && current !== desired) {
              if (fam === 'builtin' || fam === null || fam === undefined) {
                desired = current;
                writeSaved(current);
              }
            }
          }

          syncGlow(theme.getTheme());
          syncFromForm();
          /* syncFromForm() may have applied a saved glow theme before the listener exists. */
          syncGlow(theme.getTheme());

          if (typeof form.subscribe === 'function') offForm = form.subscribe(syncFromForm);

          offTheme = ctx.on('theme/change', function (snapshot) {
            syncGlow(snapshot);
            if (restoring || !initialised) return;
            var next = snapshot.preference;
            var seq = ++changeSeq;
            if (isOurTheme(next)) {
              desired = next;
              writeSaved(next);
              if (readFamily() !== FAMILY_ID) writeFamily(FAMILY_ID);
              return;
            }
            if (!builtin(next)) return;
            if (adoptEchoPending) {
              /* Deferred adopt() after one of the host's own ui-theme writes (e.g. font size). */
              adoptEchoPending = false;
              if (adoptEchoTimer) { clearTimeout(adoptEchoTimer); adoptEchoTimer = null; }
              if (readFamily() === FAMILY_ID && desired && isOurTheme(desired) && theme.getTheme().preference !== desired) {
                try { theme.setTheme(desired); } catch (error) { /* our theme is registered */ }
              }
              return;
            }
            /* Genuine built-in click stays built-in after this stack; a host adoption
             * is followed synchronously by syncFromForm() re-asserting desired. */
            Promise.resolve().then(function () {
              if (restoring || seq !== changeSeq) return;
              if (theme.getTheme().preference !== next) return;
              if (!builtin(next)) return;
              desired = next;
              writeSaved(next);
              var fam = readFamily();
              if (fam === FAMILY_ID || fam === 'builtin' || fam === null || fam === undefined) writeFamily('builtin');
            });
          });

          controller = {
            applyTheme: function (id) {
              if (!THEME_BY_ID[id]) return;
              desired = id;
              writeSaved(id);
              writeFamily(FAMILY_ID);
              writeResume('');
              if (theme.getTheme().preference !== id) theme.setTheme(id);
            },
            applyPreference: function (value) {
              if (!builtin(value)) return;
              desired = value;
              writeSaved(value);
              writeFamily('builtin');
              if (theme.getTheme().preference !== value) theme.setTheme(value);
            },
          };

          return function dispose() {
            controller = null;
            restoring = true;
            changeSeq++;
            adoptEchoPending = false;
            if (adoptEchoTimer) { clearTimeout(adoptEchoTimer); adoptEchoTimer = null; }
            if (offTheme) { try { offTheme(); } catch (error) { /* already removed */ } }
            if (offForm) { try { offForm(); } catch (error) { /* already removed */ } }
            if (typeof document !== 'undefined' && document.body && document.body.hasAttribute(GLOW_ATTR)) {
              document.body.removeAttribute(GLOW_ATTR);
            }
            var current = theme.getTheme().preference;
            var oursActive = isOurTheme(current);
            for (var i = disposers.length - 1; i >= 0; i--) {
              try { disposers[i](); } catch (error) { /* already withdrawn */ }
            }
            if (oursActive) {
              if (previous !== current) {
                var live = theme.getTheme().themes;
                var valid = builtin(previous) || live.some(function (item) { return item.id === previous; });
                if (valid) {
                  try { theme.setTheme(previous); } catch (error) { /* previous theme was withdrawn meanwhile */ }
                }
              }
              /* Release ownership on disable: hand it to the pack that owned the restored theme,
               * or to built-in appearance. A short resume stamp lets a hot reload (same pack
               * re-applied within RESUME_WINDOW_MS) reclaim its saved theme without a click. */
              var nextFamily = familyOfTheme(previous);
              if (nextFamily === FAMILY_ID) nextFamily = 'builtin';
              writeFamily(nextFamily || 'builtin');
              writeResume(String(Date.now()));
            }
            restoring = false;
          };
        }, 'synthwave-themes: register, restore and persist the palette');

        ctx.slots.inject('settings.general.item', function () {
          return ctx.slots.register({
            name: 'settings.general.item',
            id: 'synthwave-themes',
            order: 13,
            locale: LOCALE_NS,
            inject: function () {
              return {
                applyTheme: function (id) { if (controller) controller.applyTheme(id); },
                applyPreference: function (value) { if (controller) controller.applyPreference(value); },
              };
            },
          }, SynthwaveRow);
        });
      },
    };
  },
});
