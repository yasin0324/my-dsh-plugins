/* Heroku Light (Rainglow) theme for DeepSeek Harness — Client half.
 *
 * Registers the palette through the client `theme` service (ctx.theme.register)
 * and makes it the active theme while this plugin is enabled. Disabling or
 * reloading the plugin restores the preference that was active before it.
 *
 * Source palette: daylerees.rainglow 1.5.2, themes/heroku-light.json (MIT).
 */
window.__ModuleLoader__.load({
  id: 'dsh-theme-heroku-light',
  factory(require) {
    var THEME_ID = 'rainglow-heroku-light';

    /* Heroku Light palette, keyed by DeepSeek Harness theme tokens. */
    var TOKENS = {
      /* ---- Surfaces ---- */
      '--dsw-alias-bg-base': '#f7f7fc',
      '--dsw-alias-bg-layer-1': '#ffffff',
      '--dsw-alias-bg-layer-2': '#f0f0f9',
      '--dsw-alias-bg-layer-3': '#e8e8f6',
      '--dsw-alias-bg-overlay': '#e4e4f5',
      '--dsw-alias-bg-module-platform': '#e8e8f6',
      '--dsw-alias-bg-multi-select': '#f0f0f9',
      '--dsw-alias-bg-document-preview': '#ececf8',
      '--dsw-alias-bg-document-selection': 'rgba(120, 115, 174, 0.30)',
      '--dsw-alias-bg-presentation-stage': '#000000',
      '--dsw-alias-bg-skeleton': 'rgba(88, 84, 128, 0.08)',
      '--dsw-alias-bg-mask-1': 'rgba(27, 27, 36, 0.32)',
      '--dsw-alias-bg-mask-2': 'rgba(27, 27, 36, 0.14)',
      '--dsw-alias-bg-mask-3': 'rgba(27, 27, 36, 0.48)',
      '--dsw-alias-bg-mask-drop': 'rgba(247, 247, 252, 0.8)',
      '--dsw-alias-bg-mask-photo': 'rgba(27, 27, 36, 0.88)',

      /* ---- Borders ---- */
      '--dsw-alias-border-l1': '#e1e1f4',
      '--dsw-alias-border-l2': '#d2d2ee',
      '--dsw-alias-border-l2-darkmode-thin': '#d2d2ee',
      '--dsw-alias-border-l3': '#cacaeb',
      '--dsw-alias-border-l4': '#adade0',
      '--dsw-alias-border-selected': '#7873ae',
      '--dsw-alias-border-inverted': 'rgba(0, 0, 0, 0)',
      '--dsw-alias-border-inverted2': 'rgba(0, 0, 0, 0)',

      /* ---- Brand and controls ---- */
      '--dsw-alias-brand-primary': '#585480',
      '--dsw-alias-brand-primary-invert': '#585480',
      '--dsw-alias-brand-primary-new-colorprimary-new-color': '#585480',
      '--dsw-alias-brand-text': '#1b1b24',
      '--dsw-alias-appearance-selected-border': '#585480',
      '--dsw-alias-appearance-selected-fill': '#e4e4f5',
      '--dsw-alias-button-primary-fill': '#585480',
      '--dsw-alias-button-primary-hover': '#6f6a9d',
      '--dsw-alias-button-primary-dimmed': '#d2d2ee',
      '--dsw-alias-button-contrast-fill': '#585480',
      '--dsw-alias-button-elevated-fill': '#ffffff',
      '--dsw-alias-button-floating-fill': '#ffffff',
      '--dsw-alias-button-floating-hover': '#f0f0f9',
      '--dsw-alias-button-ghost-active-border': '#7873ae',
      '--dsw-alias-button-ghost-active-fill': '#e4e4f5',
      '--dsw-alias-button-ghost-active-hover': '#d2d2ee',
      '--dsw-alias-button-info-fill': '#7873ae',
      '--dsw-alias-button-info-hover': '#585480',
      '--dsw-alias-button-tool-bar-fill': 'rgba(88, 84, 128, 0.5)',
      '--dsw-alias-button-tool-bar-fill-invisible': 'rgba(27, 27, 36, 0.36)',
      '--dsw-alias-button-tool-bar-hover': 'rgba(88, 84, 128, 0.6)',
      '--dsw-alias-interactive-bg-hover': 'rgba(88, 84, 128, 0.08)',
      '--dsw-alias-interactive-bg-active': 'rgba(88, 84, 128, 0.14)',
      '--dsw-alias-interactive-bg-hover-accent': 'rgba(120, 115, 174, 0.24)',
      '--dsw-alias-interactive-bg-hover-danger': 'rgba(230, 31, 68, 0.08)',
      '--dsw-alias-interactive-bg-hover-solid': '#ececf8',
      '--dsw-alias-switch-thumb': '#ffffff',

      /* ---- Cards, charts and trajectory ---- */
      '--dsw-alias-card-fill': '#f0f0f9',
      '--dsw-alias-card-fill-hover': '#e8e8f6',
      '--dsw-alias-card-tile-fill': 'color-mix(in srgb, #ffffff 55%, transparent)',
      '--dsw-alias-chart-messages': '#585480',
      '--dsw-alias-chart-system': '#adade0',
      '--dsw-alias-chart-tools': '#7873ae',
      '--dsw-alias-trajectory-accent': '#7873ae',
      '--dsw-alias-turn-trigger-bg': '#f0f0f9',
      '--dsw-alias-turn-trigger-bg-hover': 'rgba(88, 84, 128, 0.08)',

      /* ---- Diff ---- */
      '--dsw-alias-code-diff-added': 'rgba(89, 165, 11, 0.12)',
      '--dsw-alias-code-diff-deleted': 'rgba(230, 31, 68, 0.10)',
      '--dsw-alias-file-diff-added-bg': '#e6f1d6',
      '--dsw-alias-file-diff-added-gutter': '#eef6e2',
      '--dsw-alias-file-diff-added-marker': '#59a50b',
      '--dsw-alias-file-diff-deleted-bg': '#f9e3e7',
      '--dsw-alias-file-diff-deleted-gutter': '#fdf0f2',
      '--dsw-alias-file-diff-deleted-marker': '#a30e29',

      /* ---- Dark ink surfaces that stay dark in both base palettes ---- */
      '--dsw-alias-hovercard-bg': '#262633',
      '--dsw-alias-hovercard-label-primary': '#ffffff',
      '--dsw-alias-hovercard-label-secondary': '#d2d2ee',
      '--dsw-alias-hovercard-label-tertiary': '#adade0',
      '--dsw-alias-hovercard-state-done': '#b0add3',
      '--dsw-alias-hovercard-state-error': '#f03e5f',
      '--dsw-alias-toast-bg': '#585480',
      '--dsw-alias-toast-label': '#ffffff',
      '--dsw-alias-toast-action': '#e4e4f5',
      '--dsw-alias-tooltip-bg': '#262633',
      '--dsw-alias-tooltip-key-bg': 'color-mix(in srgb, #262633, white 18%)',
      '--dsw-alias-tooltip-label': '#ffffff',

      /* ---- Illustration ---- */
      '--dsw-alias-illustration-background': '#ececf8',
      '--dsw-alias-illustration-backing': '#d2d2ee',
      '--dsw-alias-illustration-detail': '#b0add3',
      '--dsw-alias-illustration-surface': '#f0f0f9',
      '--dsw-alias-illustration-inset': '#f0f0f9',
      '--dsw-alias-illustration-shadow': '#f0f0f9',

      /* ---- JSON tree ---- */
      '--dsw-alias-json-tree-hover': 'rgba(88, 84, 128, 0.06)',
      '--dsw-alias-json-tree-icon': '#747497',
      '--dsw-alias-json-tree-keyword': '#7873ae',
      '--dsw-alias-json-tree-number': '#6daf36',
      '--dsw-alias-json-tree-property': '#585480',
      '--dsw-alias-json-tree-punctuation': '#1b1b24',
      '--dsw-alias-json-tree-string': '#6daf36',

      /* ---- Labels and links ---- */
      '--dsw-alias-label-primary': '#1b1b24',
      '--dsw-alias-label-primary-bluish': '#262633',
      '--dsw-alias-label-primary-dimmed': '#2f2f3c',
      '--dsw-alias-label-primary-foreground': '#ffffff',
      '--dsw-alias-label-primary-inverted': '#ffffff',
      '--dsw-alias-label-secondary': '#505067',
      '--dsw-alias-label-tertiary': '#747497',
      '--dsw-alias-label-caption': '#9a9ad9',
      '--dsw-alias-label-dimmed': '#d2d2ee',
      '--dsw-alias-label-document-preview': '#505067',
      '--dsw-alias-label-on-color': '#ffffff',
      '--dsw-alias-label-shimmer': 'color-mix(in srgb, #1b1b24 30%, transparent)',
      '--dsw-alias-label-deep-diving': '#585480',
      '--dsw-alias-label-deep-diving-shimmer': '#7873ae',
      '--dsw-alias-link': '#585480',

      /* ---- Markdown ---- */
      '--dsw-alias-markdown-citation': '#e4e4f5',
      '--dsw-alias-markdown-code-block': '#f0f0f9',
      '--dsw-alias-markdown-code-block-banner': '#ececf8',
      '--dsw-alias-markdown-code-segment-selected': '#ffffff',
      '--dsw-alias-markdown-code-segment-unselected': '#f0f0f9',
      '--dsw-alias-markdown-inline-code': '#ececf8',
      '--dsw-alias-markdown-placeholder': '#f0f0f9',
      '--dsw-alias-markdown-tag': '#e4e4f5',

      /* ---- Menus and scrollbars ---- */
      '--dsw-alias-menu-group-header-fill': 'rgba(240, 240, 249, 0.94)',
      '--dsw-alias-menu-icon': '#505067',
      '--dsw-alias-scrollbar-bg-l1': '#cacaeb',
      '--dsw-alias-scrollbar-bg-l2': '#bfbfe7',
      '--dsw-alias-scrollbar-hover-l1': '#adade0',
      '--dsw-alias-scrollbar-hover-l2': '#9a9ad9',

      /* ---- States ---- */
      '--dsw-alias-state-business-primary': '#585480',
      '--dsw-alias-state-business-tertiary': '#e4e4f5',
      '--dsw-alias-state-done-primary': '#6a1faf',
      '--dsw-alias-state-error-primary': '#ba0e2e',
      '--dsw-alias-state-error-secondary': '#e61f44',
      '--dsw-alias-state-idle-primary': '#cacaeb',
      '--dsw-alias-state-success-primary': '#59a50b',
      '--dsw-alias-state-success-secondary': '#6daf36',
      '--dsw-alias-state-success-tertiary': '#e8f3dd',
      '--dsw-alias-state-warn-label': '#c48405',
      '--dsw-alias-state-warn-primary': '#c48405',
      '--dsw-alias-state-warn-secondary': '#f7b83d',
      '--dsw-alias-state-warn-tertiary': '#fdf1d6',

      /* ---- Aliases read by a few components without a stylesheet declaration ---- */
      '--dsw-alias-bg-layer-4': '#e8e8f6',
      '--dsw-alias-bg-l1': '#f0f0f9',
      '--dsw-alias-bg-l2': '#ececf8',
      '--dsw-alias-label-error': '#ba0e2e',
      '--dsw-alias-label-quaternary': '#9a9ad9',
      '--dsw-alias-fill-tsp-secondary': 'rgba(88, 84, 128, 0.06)',
      '--dsw-alias-separator-primary': '#d2d2ee',

      /* ---- Component-specific tokens ---- */
      '--dsw-menu-surface-fill': 'rgba(247, 247, 252, 0.82)',
      '--dsw-specific-menu': 'rgba(247, 247, 252, 0.94)',
      '--dsw-specific-sidebar-fill': '#e4e4f5',
      '--dsw-specific-sidebar-nav-item-active': '#bfbfe7',
      '--dsw-specific-sidebar-nav-item-active-accent': '#bfbfe7',
      '--dsw-specific-sidebar-right-flash': '#585480',
      '--dsw-specific-sidebar-glass-fill': 'rgb(255 255 255 / 0.45)',
      '--dsw-specific-sidebar-glass-hover': 'rgb(255 255 255 / 0.35)',
      '--dsw-specific-sidebar-glass-collapsed-fill': 'transparent',
      '--dsw-specific-sidebar-glass-collapsed-hover': 'rgba(88, 84, 128, 0.08)',
      '--dsw-specific-bubble': '#e8e8f6',
      '--dsw-specific-bubble-highlight': '#d2d2ee',
      '--dsw-specific-file-upload-track': 'rgba(88, 84, 128, 0.12)',
      '--dsw-specific-guide-hero': '#bfbfe7',
      '--dsw-specific-input-major': '#ffffff',
      '--dsw-specific-login-input': '#f0f0f9',
      '--dsw-specific-selector': '#f0f0f9',
      '--dsw-specific-tip': '#ececf8',

      /* ---- Think fade and onboarding chrome ---- */
      '--dsw-linear-gradient-think': 'linear-gradient(180deg, #f7f7fc 20.19%, rgba(247, 247, 252, 0) 100%)',
      '--dsw-linear-think-select': 'linear-gradient(180deg, #ececf8 20.19%, rgba(236, 236, 248, 0) 100%)',
      '--dsw-alias-onboarding-accent': '#585480',
      '--dsw-gradient-onboarding-violet-stops': '#3c3c9f 33.102%, #7873ae 50.954%, #b0add3 85.326%, #3c3c9f',
      '--dsw-gradient-onboarding-blue-stops': '#585480 18.75%, #6f6a9d 51.78%, #b0add3 86.252%, #585480',
      '--dsw-gradient-onboarding-cyan-stops': '#59a50b 21.154%, #6daf36 50.954%, #a1d576 85.326%, #59a50b',
      '--dsw-alias-onboarding-card-fill': 'color-mix(in srgb, #ffffff 80%, transparent)',
      '--dsw-alias-onboarding-secondary-fill': '#ffffff',
      '--dsw-alias-onboarding-checkbox-border': 'rgba(27, 27, 36, 0.2)',

      /* ---- Shiki code highlighting (mapped from tokenColors) ---- */
      '--shiki-foreground': '#1b1b24',
      '--shiki-background': '#f0f0f9',
      '--shiki-token-constant': '#7873ae',
      '--shiki-token-string': '#6daf36',
      '--shiki-token-comment': '#505067',
      '--shiki-token-keyword': '#7873ae',
      '--shiki-token-parameter': '#1b1b24',
      '--shiki-token-function': '#b0add3',
      '--shiki-token-string-expression': '#6daf36',
      '--shiki-token-punctuation': '#1b1b24',
      '--shiki-token-link': '#585480',
    };

    return {
      name: 'heroku-light-theme',
      inject: ['theme'],
      apply: function (ctx) {
        ctx.effect(function () {
          var theme = ctx.theme;
          var previous = theme.getTheme().preference;
          var unregister = theme.register({
            id: THEME_ID,
            colorScheme: 'light',
            tokens: TOKENS,
          });
          theme.setTheme(THEME_ID);

          return function dispose() {
            var wasActive = theme.getTheme().preference === THEME_ID;
            unregister();
            if (!wasActive || previous === THEME_ID) return;
            var themes = theme.getTheme().themes;
            if (previous === 'system' || themes.some(function (item) { return item.id === previous; })) {
              try { theme.setTheme(previous); } catch (error) { /* the previous theme was withdrawn meanwhile */ }
            }
          };
        }, 'heroku-light-theme: register and apply the Heroku Light palette');
      },
    };
  },
});
