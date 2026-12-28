/* Rainglow themes for DeepSeek Harness — Client half.
 *
 * 325 themes from daylerees.rainglow 1.5.2, registered through the client
 * `theme` service (ctx.theme.register). A Settings → General row lets the user
 * search, filter and apply any theme; the choice is persisted in localStorage.
 * Heroku Light keeps the hand-tuned token set from dsh-theme-heroku-light.
 *
 * GENERATED FILE — edit src/client.template.js and run tools/build-client.mjs.
 */
window.__ModuleLoader__.load({
  id: 'dsh-theme-rainglow',
  factory(require) {
    var React = require('react');
    var h = React.createElement;

    var THEME_PREFIX = 'rainglow-';
    var DEFAULT_THEME_ID = 'rainglow-heroku-light';
    var STORAGE_KEY = 'dsh.rainglow.selected';
    var LOCALE_NS = 'settings.rainglow';
    var STYLE_ID = 'dsh-rainglow-theme-style';

    /* Inlined by tools/build-client.mjs. */
    var DATA = /*__RAINGLOW_DATA__*/null;
    var OVERRIDES = /*__RAINGLOW_OVERRIDES__*/null;
    var KEYS = DATA.keys;
    var SYNTAX_KEYS = DATA.meta.syntaxKeys;

    /* ------------------------------------------------------------------ *
     * Color helpers
     * ------------------------------------------------------------------ */

    var colorCache = {};

    function parseColor(input) {
      if (typeof input !== 'string') return null;
      var key = input.trim();
      var cached = colorCache[key];
      if (cached) return cached;
      var match = /^#([0-9a-f]{3,8})$/i.exec(key);
      if (!match) return null;
      var hex = match[1];
      var r;
      var g;
      var b;
      var a = 1;
      if (hex.length === 3) {
        r = parseInt(hex[0] + hex[0], 16);
        g = parseInt(hex[1] + hex[1], 16);
        b = parseInt(hex[2] + hex[2], 16);
      } else if (hex.length === 4) {
        r = parseInt(hex[0] + hex[0], 16);
        g = parseInt(hex[1] + hex[1], 16);
        b = parseInt(hex[2] + hex[2], 16);
        a = parseInt(hex[3] + hex[3], 16) / 255;
      } else if (hex.length === 6) {
        r = parseInt(hex.slice(0, 2), 16);
        g = parseInt(hex.slice(2, 4), 16);
        b = parseInt(hex.slice(4, 6), 16);
      } else if (hex.length === 8) {
        r = parseInt(hex.slice(0, 2), 16);
        g = parseInt(hex.slice(2, 4), 16);
        b = parseInt(hex.slice(4, 6), 16);
        a = parseInt(hex.slice(6, 8), 16) / 255;
      } else {
        return null;
      }
      cached = { r: r, g: g, b: b, a: a };
      colorCache[key] = cached;
      return cached;
    }

    function toHex(color) {
      function part(value) {
        var n = Math.max(0, Math.min(255, Math.round(value)));
        return (n < 16 ? '0' : '') + n.toString(16);
      }
      return '#' + part(color.r) + part(color.g) + part(color.b);
    }

    function mix(from, to, weight) {
      var a = typeof from === 'string' ? parseColor(from) : from;
      var b = typeof to === 'string' ? parseColor(to) : to;
      if (!a || !b) return typeof from === 'string' ? from : to;
      return toHex({
        r: a.r + (b.r - a.r) * weight,
        g: a.g + (b.g - a.g) * weight,
        b: a.b + (b.b - a.b) * weight,
      });
    }

    function alpha(color, opacity) {
      var c = typeof color === 'string' ? parseColor(color) : color;
      if (!c) return String(color);
      return 'rgba(' + c.r + ', ' + c.g + ', ' + c.b + ', ' + Math.round(opacity * 1000) / 1000 + ')';
    }

    function opaque(color, over) {
      var c = typeof color === 'string' ? parseColor(color) : color;
      if (!c) return typeof over === 'string' ? over : color;
      if (c.a >= 0.999) return toHex(c);
      var o = typeof over === 'string' ? parseColor(over) : over;
      if (!o) o = { r: 255, g: 255, b: 255 };
      var keep = c.a;
      return toHex({
        r: c.r * keep + o.r * (1 - keep),
        g: c.g * keep + o.g * (1 - keep),
        b: c.b * keep + o.b * (1 - keep),
      });
    }

    function luminance(color) {
      var c = typeof color === 'string' ? parseColor(color) : color;
      if (!c) return 0.5;
      var channels = [c.r / 255, c.g / 255, c.b / 255].map(function (value) {
        return value <= 0.03928 ? value / 12.92 : Math.pow((value + 0.055) / 1.055, 2.4);
      });
      return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
    }

    function contrast(a, b) {
      var la = luminance(a);
      var lb = luminance(b);
      var high = Math.max(la, lb);
      var low = Math.min(la, lb);
      return (high + 0.05) / (low + 0.05);
    }

    /** Return a color at least `minimum` contrast against `background`, nudged toward black/white only when needed. */
    function ensureContrast(color, background, minimum) {
      var base = opaque(color, background);
      if (contrast(base, background) >= minimum) return base;
      var toward = contrast('#ffffff', background) >= contrast('#000000', background) ? '#ffffff' : '#000000';
      var low = 0;
      var high = 1;
      var best = toward;
      for (var i = 0; i < 14; i++) {
        var mid = (low + high) / 2;
        var candidate = mix(base, toward, mid);
        if (contrast(candidate, background) >= minimum) {
          best = candidate;
          high = mid;
        } else {
          low = mid;
        }
      }
      return best;
    }

    /** Like ensureContrast, but the result must clear `minimum` against every surface in `backgrounds`. */
    function ensureContrastOn(color, backgrounds, minimum) {
      var base = opaque(color, backgrounds[0]);
      function meets(candidate) {
        for (var i = 0; i < backgrounds.length; i++) {
          if (contrast(candidate, backgrounds[i]) < minimum) return false;
        }
        return true;
      }
      if (meets(base)) return base;
      var whiteScore = Infinity;
      var blackScore = Infinity;
      for (var j = 0; j < backgrounds.length; j++) {
        whiteScore = Math.min(whiteScore, contrast('#ffffff', backgrounds[j]));
        blackScore = Math.min(blackScore, contrast('#000000', backgrounds[j]));
      }
      var toward = whiteScore >= blackScore ? '#ffffff' : '#000000';
      var low = 0;
      var high = 1;
      var best = toward;
      for (var k = 0; k < 18; k++) {
        var mid = (low + high) / 2;
        var candidate = mix(base, toward, mid);
        if (meets(candidate)) {
          best = candidate;
          high = mid;
        } else {
          low = mid;
        }
      }
      return best;
    }

    /** Darken a surface until white text reaches `target` contrast on it. */
    function surfaceForWhite(surface, target) {
      var out = surface;
      for (var i = 0; i < 80 && contrast('#ffffff', out) < target; i++) out = mix(out, '#050508', 0.10);
      return out;
    }

    /* ------------------------------------------------------------------ *
     * VS Code theme → DeepSeek Harness token mapper
     * ------------------------------------------------------------------ */

    function buildTokens(theme) {
      var C = {};
      for (var i = 0; i < KEYS.length; i++) {
        if (theme.c[i] != null) C[KEYS[i]] = theme.c[i];
      }
      var S = {};
      for (var j = 0; j < SYNTAX_KEYS.length; j++) S[SYNTAX_KEYS[j]] = theme.s[j];

      var BG = opaque(C['editor.background'], '#ffffff');
      var FIG = C['editor.foreground'] || C['foreground'] || C['input.foreground'] || (luminance(BG) > 0.4 ? '#1b1b24' : '#e6e6e6');
      var LIGHT = luminance(BG) > 0.4;
      var WHITE = '#ffffff';
      var BLACK = '#000000';

      var T = {};

      /* ---- anchor colors from the VS Code palette ---- */
      var accent = opaque(C['button.background'] || C['focusBorder'] || C['badge.background'] || C['statusBar.background'] || S.keyword || FIG, BG);
      var accentStrong = opaque(C['extensionButton.prominentBackground'] || C['focusBorder'] || C['statusBar.background'] || accent, BG);
      var accentHover = opaque(C['extensionButton.prominentHoverBackground'] || mix(accentStrong, WHITE, 0.14), BG);
      var accentFg = opaque(C['extensionButton.prominentForeground'] || C['button.foreground'] || '#ffffff', accentStrong);
      var onAccent = ensureContrast(accentFg, accentStrong, 4.5);
      var success = opaque(C['editorGutter.addedBackground'] || C['gitDecoration.untrackedResourceForeground'] || C['editorOverviewRuler.addedForeground'] || '#3fb950', BG);
      var successAlt = opaque(C['editorOverviewRuler.addedForeground'] || C['gitDecoration.untrackedResourceForeground'] || success, BG);
      var error = opaque(C['gitDecoration.deletedResourceForeground'] || C['editorGutter.deletedBackground'] || C['notification.errorBackground'] || '#e5534b', BG);
      var errorAlt = opaque(C['editorGutter.deletedBackground'] || C['notification.errorBackground'] || error, BG);
      var warn = opaque(C['gitDecoration.modifiedResourceForeground'] || C['editorGutter.modifiedBackground'] || C['notification.warningBackground'] || '#d29922', BG);
      var warnAlt = opaque(C['editorGutter.modifiedBackground'] || C['notification.warningBackground'] || warn, BG);
      var done = opaque(C['gitDecoration.conflictingResourceForeground'] || C['editorOverviewRuler.infoForeground'] || accentStrong, BG);
      var link = ensureContrast(opaque(C['editorLink.activeForeground'] || C['textLink.activeForeground'] || accentStrong, BG), BG, 3.2);

      /* ---- surfaces ---- */
      var L1 = LIGHT ? (luminance(BG) > 0.985 ? BG : mix(BG, WHITE, 0.55)) : mix(BG, FIG, 0.06);
      var L2 = mix(BG, FIG, LIGHT ? 0.035 : 0.10);
      var L3 = mix(BG, FIG, LIGHT ? 0.06 : 0.14);
      var OV = mix(BG, FIG, LIGHT ? 0.085 : 0.20);
      var moduleBg = opaque(C['editorGroup.background'] || C['editorGroupHeader.tabsBackground'] || L3, BG);
      var multiSelect = opaque(C['peekViewResult.background'] || L2, BG);
      var docPreview = opaque(C['editorGroup.background'] || C['editorGutter.background'] || L2, BG);
      var skeleton = alpha(FIG, LIGHT ? 0.08 : 0.10);
      var sidebarFill = opaque(C['sideBar.background'] || L2, BG);

      /* ---- borders ---- */
      var B1 = mix(BG, FIG, LIGHT ? 0.07 : 0.08);
      var B2 = mix(BG, FIG, LIGHT ? 0.12 : 0.14);
      var B3 = mix(BG, FIG, LIGHT ? 0.17 : 0.20);
      var B4 = mix(BG, FIG, LIGHT ? 0.25 : 0.28);

      /* ---- text ladder, contrast-guarded against every surface the tokens land on ---- */
      var textSurfaces = [BG, L1, L2, L3, OV, sidebarFill];
      var softSurfaces = [BG, L1, L2, sidebarFill];
      var textPrimary = ensureContrastOn(FIG, textSurfaces, 4.5);
      var textSecondary = ensureContrastOn(mix(textPrimary, BG, 0.22), softSurfaces, 4.5);
      var textTertiary = ensureContrastOn(mix(textPrimary, BG, 0.36), softSurfaces, 3.5);
      var textCaption = ensureContrastOn(mix(textPrimary, BG, 0.50), [BG, L1], 2.8);
      var textDimmed = mix(textPrimary, BG, 0.74);
      var textPrimaryDimmed = mix(textPrimary, BG, 0.12);
      var textPrimaryBluish = mix(textPrimary, accent, 0.18);
      var previewLabel = ensureContrastOn(textSecondary, [docPreview, BG], 4.5);

      /* ---- interactive accent states: readable text on their own tinted surfaces ---- */
      var businessTertiary = mix(BG, accentStrong, 0.16);
      var businessPrimary = ensureContrastOn(accentStrong, [businessTertiary, L1, L2, BG], 4.5);
      var warnTertiary = mix(BG, warn, 0.15);
      var warnLabel = ensureContrastOn(warn, [warnTertiary, BG, L1, L2], 4.5);
      var toastAction = ensureContrast(mix(onAccent, accentStrong, 0.18), accentStrong, 4.5);

      /* ---- dark ink surfaces shared by hover cards and tooltips ---- */
      var inkSurface = surfaceForWhite(LIGHT ? mix('#14141a', accentStrong, 0.30) : mix(BG, FIG, 0.20), 7.0);
      var inkPrimary = '#ffffff';
      var inkSecondary = ensureContrast(mix('#ffffff', accent, 0.22), inkSurface, 4.5);
      var inkTertiary = ensureContrast(mix('#ffffff', accent, 0.42), inkSurface, 3.5);
      var inkDone = ensureContrast(mix(done, WHITE, 0.35), inkSurface, 3.0);
      var inkError = ensureContrast(mix(errorAlt, WHITE, 0.15), inkSurface, 3.0);

      /* ---- markdown / code block surfaces ---- */
      var codeBlock = mix(BG, FIG, LIGHT ? 0.035 : 0.06);
      var codeBanner = mix(BG, FIG, LIGHT ? 0.055 : 0.09);
      var codeInline = mix(BG, FIG, LIGHT ? 0.05 : 0.08);

      /* ---- sidebar ---- */
      var sidebarActive = opaque(C['sideBarSectionHeader.background'] || mix(sidebarFill, accentStrong, 0.18), sidebarFill);
      var sidebarActiveAccent = mix(sidebarActive, accentStrong, 0.28);

      /* ---- onboarding stops ---- */
      var gradFirst = LIGHT ? mix(accentStrong, BLACK, 0.22) : mix(accentStrong, WHITE, 0.18);
      var gradThird = mix(accent, WHITE, 0.38);
      var gradSecond = mix(accentStrong, accent, 0.55);
      var gradCyanMid = mix(success, WHITE, 0.42);
      var gradCyanFirst = LIGHT ? mix(success, BLACK, 0.18) : mix(success, WHITE, 0.16);

      /* ================= tokens ================= */

      /* ---- Surfaces ---- */
      T['--dsw-alias-bg-base'] = BG;
      T['--dsw-alias-bg-layer-1'] = L1;
      T['--dsw-alias-bg-layer-2'] = L2;
      T['--dsw-alias-bg-layer-3'] = L3;
      T['--dsw-alias-bg-overlay'] = OV;
      T['--dsw-alias-bg-module-platform'] = moduleBg;
      T['--dsw-alias-bg-multi-select'] = multiSelect;
      T['--dsw-alias-bg-document-preview'] = docPreview;
      T['--dsw-alias-bg-document-selection'] = alpha(accent, 0.30);
      T['--dsw-alias-bg-presentation-stage'] = '#000000';
      T['--dsw-alias-bg-skeleton'] = skeleton;
      T['--dsw-alias-bg-mask-1'] = LIGHT ? 'rgba(0, 0, 0, 0.32)' : 'rgba(0, 0, 0, 0.5)';
      T['--dsw-alias-bg-mask-2'] = LIGHT ? 'rgba(0, 0, 0, 0.14)' : 'rgba(0, 0, 0, 0.2)';
      T['--dsw-alias-bg-mask-3'] = 'rgba(0, 0, 0, 0.48)';
      T['--dsw-alias-bg-mask-drop'] = alpha(LIGHT ? mix(BG, WHITE, 0.5) : mix(BG, FIG, 0.05), 0.78);
      T['--dsw-alias-bg-mask-photo'] = 'rgba(0, 0, 0, 0.88)';

      /* ---- Borders ---- */
      T['--dsw-alias-border-l1'] = B1;
      T['--dsw-alias-border-l2'] = B2;
      T['--dsw-alias-border-l2-darkmode-thin'] = B2;
      T['--dsw-alias-border-l3'] = B3;
      T['--dsw-alias-border-l4'] = B4;
      T['--dsw-alias-border-selected'] = accent;
      T['--dsw-alias-border-inverted'] = LIGHT ? 'rgba(0, 0, 0, 0)' : 'rgba(255, 255, 255, 0.06)';
      T['--dsw-alias-border-inverted2'] = LIGHT ? 'rgba(0, 0, 0, 0)' : 'rgba(255, 255, 255, 0.08)';

      /* ---- Brand and controls ---- */
      T['--dsw-alias-brand-primary'] = accentStrong;
      T['--dsw-alias-brand-primary-invert'] = accentStrong;
      T['--dsw-alias-brand-primary-new-colorprimary-new-color'] = accentStrong;
      T['--dsw-alias-brand-text'] = textPrimary;
      T['--dsw-alias-appearance-selected-border'] = accentStrong;
      T['--dsw-alias-appearance-selected-fill'] = mix(BG, accentStrong, 0.16);
      T['--dsw-alias-button-primary-fill'] = accentStrong;
      T['--dsw-alias-button-primary-hover'] = accentHover;
      T['--dsw-alias-button-primary-dimmed'] = mix(accentStrong, BG, 0.62);
      T['--dsw-alias-button-contrast-fill'] = accentStrong;
      T['--dsw-alias-button-elevated-fill'] = LIGHT ? L1 : L2;
      T['--dsw-alias-button-floating-fill'] = LIGHT ? L1 : L2;
      T['--dsw-alias-button-floating-hover'] = L2;
      T['--dsw-alias-button-ghost-active-border'] = accent;
      T['--dsw-alias-button-ghost-active-fill'] = mix(BG, accentStrong, 0.16);
      T['--dsw-alias-button-ghost-active-hover'] = mix(BG, accentStrong, 0.26);
      T['--dsw-alias-button-info-fill'] = accent;
      T['--dsw-alias-button-info-hover'] = mix(accent, LIGHT ? BLACK : WHITE, 0.14);
      T['--dsw-alias-button-tool-bar-fill'] = 'rgba(84, 85, 87, 0.5)';
      T['--dsw-alias-button-tool-bar-fill-invisible'] = 'rgba(31, 31, 31, 0.36)';
      T['--dsw-alias-button-tool-bar-hover'] = 'rgba(84, 85, 87, 0.6)';
      T['--dsw-alias-interactive-bg-hover'] = alpha(accentStrong, 0.08);
      T['--dsw-alias-interactive-bg-active'] = alpha(accentStrong, 0.14);
      T['--dsw-alias-interactive-bg-hover-accent'] = alpha(accent, 0.24);
      T['--dsw-alias-interactive-bg-hover-danger'] = alpha(errorAlt, 0.08);
      T['--dsw-alias-interactive-bg-hover-solid'] = mix(BG, FIG, LIGHT ? 0.035 : 0.08);
      T['--dsw-alias-switch-thumb'] = LIGHT ? '#ffffff' : mix(FIG, WHITE, 0.6);

      /* ---- Cards, charts and trajectory ---- */
      T['--dsw-alias-card-fill'] = mix(BG, FIG, LIGHT ? 0.035 : 0.06);
      T['--dsw-alias-card-fill-hover'] = mix(BG, FIG, LIGHT ? 0.06 : 0.10);
      T['--dsw-alias-card-tile-fill'] = LIGHT ? 'rgba(255, 255, 255, 0.55)' : 'rgba(255, 255, 255, 0.05)';
      T['--dsw-alias-chart-messages'] = accent;
      T['--dsw-alias-chart-system'] = textTertiary;
      T['--dsw-alias-chart-tools'] = accentStrong;
      T['--dsw-alias-trajectory-accent'] = accent;
      T['--dsw-alias-turn-trigger-bg'] = mix(BG, FIG, LIGHT ? 0.035 : 0.06);
      T['--dsw-alias-turn-trigger-bg-hover'] = alpha(accentStrong, 0.08);

      /* ---- Diff ---- */
      T['--dsw-alias-code-diff-added'] = alpha(success, 0.14);
      T['--dsw-alias-code-diff-deleted'] = alpha(errorAlt, 0.12);
      T['--dsw-alias-file-diff-added-bg'] = mix(BG, success, 0.14);
      T['--dsw-alias-file-diff-added-gutter'] = mix(BG, success, 0.085);
      T['--dsw-alias-file-diff-added-marker'] = success;
      T['--dsw-alias-file-diff-deleted-bg'] = mix(BG, errorAlt, 0.13);
      T['--dsw-alias-file-diff-deleted-gutter'] = mix(BG, errorAlt, 0.08);
      T['--dsw-alias-file-diff-deleted-marker'] = error;

      /* ---- Dark ink surfaces ---- */
      T['--dsw-alias-hovercard-bg'] = inkSurface;
      T['--dsw-alias-hovercard-label-primary'] = inkPrimary;
      T['--dsw-alias-hovercard-label-secondary'] = inkSecondary;
      T['--dsw-alias-hovercard-label-tertiary'] = inkTertiary;
      T['--dsw-alias-hovercard-state-done'] = inkDone;
      T['--dsw-alias-hovercard-state-error'] = inkError;
      T['--dsw-alias-toast-bg'] = accentStrong;
      T['--dsw-alias-toast-label'] = onAccent;
      T['--dsw-alias-toast-action'] = toastAction;
      T['--dsw-alias-tooltip-bg'] = inkSurface;
      T['--dsw-alias-tooltip-key-bg'] = mix(inkSurface, WHITE, 0.18);
      T['--dsw-alias-tooltip-label'] = inkPrimary;

      /* ---- Illustration ---- */
      T['--dsw-alias-illustration-background'] = mix(BG, FIG, LIGHT ? 0.025 : 0.05);
      T['--dsw-alias-illustration-backing'] = mix(BG, FIG, LIGHT ? 0.14 : 0.18);
      T['--dsw-alias-illustration-detail'] = mix(BG, FIG, LIGHT ? 0.28 : 0.32);
      T['--dsw-alias-illustration-surface'] = mix(BG, FIG, LIGHT ? 0.05 : 0.09);
      T['--dsw-alias-illustration-inset'] = mix(BG, FIG, LIGHT ? 0.05 : 0.09);
      T['--dsw-alias-illustration-shadow'] = mix(BG, FIG, LIGHT ? 0.05 : 0.09);

      /* ---- JSON tree ---- */
      T['--dsw-alias-json-tree-hover'] = alpha(FIG, 0.045);
      T['--dsw-alias-json-tree-icon'] = textTertiary;
      T['--dsw-alias-json-tree-keyword'] = S.keyword || accent;
      T['--dsw-alias-json-tree-number'] = S.number || S.constant || accent;
      T['--dsw-alias-json-tree-property'] = S.tag || S.constant || accent;
      T['--dsw-alias-json-tree-punctuation'] = textPrimary;
      T['--dsw-alias-json-tree-string'] = S.string || success;

      /* ---- Labels and links ---- */
      T['--dsw-alias-label-primary'] = textPrimary;
      T['--dsw-alias-label-primary-bluish'] = textPrimaryBluish;
      T['--dsw-alias-label-primary-dimmed'] = textPrimaryDimmed;
      T['--dsw-alias-label-primary-foreground'] = onAccent;
      T['--dsw-alias-label-primary-inverted'] = onAccent;
      T['--dsw-alias-label-secondary'] = textSecondary;
      T['--dsw-alias-label-tertiary'] = textTertiary;
      T['--dsw-alias-label-caption'] = textCaption;
      T['--dsw-alias-label-dimmed'] = textDimmed;
      T['--dsw-alias-label-document-preview'] = previewLabel;
      T['--dsw-alias-label-on-color'] = onAccent;
      T['--dsw-alias-label-shimmer'] = alpha(FIG, 0.3);
      T['--dsw-alias-label-deep-diving'] = accentStrong;
      T['--dsw-alias-label-deep-diving-shimmer'] = accent;
      T['--dsw-alias-link'] = link;

      /* ---- Markdown ---- */
      T['--dsw-alias-markdown-citation'] = mix(BG, accent, 0.10);
      T['--dsw-alias-markdown-code-block'] = codeBlock;
      T['--dsw-alias-markdown-code-block-banner'] = codeBanner;
      T['--dsw-alias-markdown-code-segment-selected'] = L1;
      T['--dsw-alias-markdown-code-segment-unselected'] = codeBlock;
      T['--dsw-alias-markdown-inline-code'] = codeInline;
      T['--dsw-alias-markdown-placeholder'] = mix(BG, FIG, LIGHT ? 0.03 : 0.05);
      T['--dsw-alias-markdown-tag'] = codeInline;

      /* ---- Menus and scrollbars ---- */
      T['--dsw-alias-menu-group-header-fill'] = alpha(L2, 0.94);
      T['--dsw-alias-menu-icon'] = textSecondary;
      T['--dsw-alias-scrollbar-bg-l1'] = mix(BG, FIG, LIGHT ? 0.16 : 0.20);
      T['--dsw-alias-scrollbar-bg-l2'] = mix(BG, FIG, LIGHT ? 0.20 : 0.24);
      T['--dsw-alias-scrollbar-hover-l1'] = mix(BG, FIG, LIGHT ? 0.26 : 0.30);
      T['--dsw-alias-scrollbar-hover-l2'] = mix(BG, FIG, LIGHT ? 0.32 : 0.36);

      /* ---- States ---- */
      T['--dsw-alias-state-business-primary'] = businessPrimary;
      T['--dsw-alias-state-business-tertiary'] = businessTertiary;
      T['--dsw-alias-state-done-primary'] = done;
      T['--dsw-alias-state-error-primary'] = error;
      T['--dsw-alias-state-error-secondary'] = errorAlt;
      T['--dsw-alias-state-idle-primary'] = mix(BG, FIG, LIGHT ? 0.18 : 0.22);
      T['--dsw-alias-state-success-primary'] = success;
      T['--dsw-alias-state-success-secondary'] = successAlt;
      T['--dsw-alias-state-success-tertiary'] = mix(BG, success, 0.14);
      T['--dsw-alias-state-warn-label'] = warnLabel;
      T['--dsw-alias-state-warn-primary'] = warn;
      T['--dsw-alias-state-warn-secondary'] = warnAlt;
      T['--dsw-alias-state-warn-tertiary'] = warnTertiary;

      /* ---- Aliases read by components without a stylesheet declaration ---- */
      T['--dsw-alias-bg-layer-4'] = L3;
      T['--dsw-alias-bg-l1'] = L2;
      T['--dsw-alias-bg-l2'] = OV;
      T['--dsw-alias-label-error'] = error;
      T['--dsw-alias-label-quaternary'] = textCaption;
      T['--dsw-alias-fill-tsp-secondary'] = alpha(FIG, 0.05);
      T['--dsw-alias-separator-primary'] = B2;

      /* ---- Component-specific tokens ---- */
      T['--dsw-menu-surface-fill'] = alpha(LIGHT ? mix(BG, WHITE, 0.35) : L1, LIGHT ? 0.82 : 0.78);
      T['--dsw-specific-menu'] = alpha(LIGHT ? mix(BG, WHITE, 0.35) : L1, 0.94);
      T['--dsw-specific-sidebar-fill'] = sidebarFill;
      /* macOS windowed sidebar frosted glass: a theme-dominant translucent tint (82% light /
       * 90% dark) lets the native vibrancy blur show through without letting the desktop
       * wallpaper hijack the hue, plus soft theme-accent washes at the top and bottom. */
      var glassLight = luminance(sidebarFill) > 0.4;
      var glassTintAlpha = glassLight ? 0.82 : 0.90;
      var glassWashTop = mix(sidebarFill, accentStrong, 0.55);
      var glassWashBottom = mix(sidebarFill, accent, 0.55);
      T['--dsw-specific-sidebar-tint'] = alpha(sidebarFill, glassTintAlpha);
      T['--dsw-specific-sidebar-wash-top'] = alpha(glassWashTop, glassLight ? 0.16 : 0.14);
      T['--dsw-specific-sidebar-wash-top-clear'] = alpha(glassWashTop, 0);
      T['--dsw-specific-sidebar-wash-bottom'] = alpha(glassWashBottom, 0.10);
      T['--dsw-specific-sidebar-wash-bottom-clear'] = alpha(glassWashBottom, 0);
      T['--dsw-specific-sidebar-nav-item-active'] = sidebarActive;
      T['--dsw-specific-sidebar-nav-item-active-accent'] = sidebarActiveAccent;
      T['--dsw-specific-sidebar-right-flash'] = accentStrong;
      T['--dsw-specific-sidebar-glass-fill'] = LIGHT ? 'rgb(255 255 255 / 0.45)' : 'rgb(255 255 255 / 0.14)';
      T['--dsw-specific-sidebar-glass-hover'] = LIGHT ? 'rgb(255 255 255 / 0.35)' : 'rgb(255 255 255 / 0.2)';
      T['--dsw-specific-sidebar-glass-collapsed-fill'] = 'transparent';
      T['--dsw-specific-sidebar-glass-collapsed-hover'] = alpha(accentStrong, 0.08);
      T['--dsw-specific-bubble'] = mix(BG, accent, LIGHT ? 0.12 : 0.18);
      T['--dsw-specific-bubble-highlight'] = mix(BG, accent, LIGHT ? 0.22 : 0.28);
      T['--dsw-specific-file-upload-track'] = alpha(FIG, 0.08);
      T['--dsw-specific-guide-hero'] = mix(BG, FIG, LIGHT ? 0.10 : 0.12);
      T['--dsw-specific-input-major'] = LIGHT ? mix(BG, WHITE, 0.6) : L2;
      T['--dsw-specific-login-input'] = L2;
      T['--dsw-specific-selector'] = L2;
      T['--dsw-specific-tip'] = mix(BG, FIG, LIGHT ? 0.04 : 0.07);

      /* ---- Think fade and onboarding chrome ---- */
      T['--dsw-linear-gradient-think'] = 'linear-gradient(180deg, ' + BG + ' 20.19%, ' + alpha(BG, 0) + ' 100%)';
      T['--dsw-linear-think-select'] = 'linear-gradient(180deg, ' + L2 + ' 20.19%, ' + alpha(L2, 0) + ' 100%)';
      T['--dsw-alias-onboarding-accent'] = accentStrong;
      T['--dsw-gradient-onboarding-violet-stops'] = gradFirst + ' 33.102%, ' + accent + ' 50.954%, ' + gradThird + ' 85.326%, ' + gradFirst;
      T['--dsw-gradient-onboarding-blue-stops'] = gradFirst + ' 18.75%, ' + gradSecond + ' 51.78%, ' + gradThird + ' 86.252%, ' + gradFirst;
      T['--dsw-gradient-onboarding-cyan-stops'] = gradCyanFirst + ' 21.154%, ' + success + ' 50.954%, ' + gradCyanMid + ' 85.326%, ' + gradCyanFirst;
      T['--dsw-alias-onboarding-card-fill'] = alpha(L1, 0.80);
      T['--dsw-alias-onboarding-secondary-fill'] = L1;
      T['--dsw-alias-onboarding-checkbox-border'] = alpha(FIG, 0.2);

      /* ---- Shiki code highlighting (mapped from tokenColors) ---- */
      T['--shiki-foreground'] = ensureContrast(textPrimary, codeBlock, 4.5);
      T['--shiki-background'] = codeBlock;
      T['--shiki-token-constant'] = S.constant || S.keyword || accent;
      T['--shiki-token-string'] = S.string || success;
      T['--shiki-token-comment'] = S.comment || textTertiary;
      T['--shiki-token-keyword'] = S.keyword || accent;
      T['--shiki-token-parameter'] = S.parameter || textPrimary;
      T['--shiki-token-function'] = S.function || accent;
      T['--shiki-token-string-expression'] = S.string || success;
      T['--shiki-token-punctuation'] = textPrimary;
      T['--shiki-token-link'] = link;

      return T;
    }

    /* ------------------------------------------------------------------ *
     * Theme catalogue
     * ------------------------------------------------------------------ */

    var REGISTERABLE = DATA.themes.map(function (item) {
      var tokens = OVERRIDES[item.id] || buildTokens(item);
      return {
        id: item.id,
        label: item.label,
        scheme: item.scheme,
        contrast: item.contrast,
        tokens: tokens,
        swatch: [
          tokens['--dsw-alias-bg-base'],
          tokens['--dsw-alias-label-primary'],
          tokens['--dsw-alias-brand-primary'],
          tokens['--shiki-token-string'],
          tokens['--shiki-token-keyword'],
        ],
      };
    });
    var REGISTERABLE_BY_ID = {};
    REGISTERABLE.forEach(function (item) { REGISTERABLE_BY_ID[item.id] = item; });

    var THEMES = REGISTERABLE;

    var THEME_BY_ID = {};
    THEMES.forEach(function (item) { THEME_BY_ID[item.id] = item; });

    var SORTED_THEMES = THEMES.slice().sort(function (a, b) { return a.label.localeCompare(b.label); });

    var COUNTS = {
      all: THEMES.length,
      light: THEMES.filter(function (item) { return item.scheme === 'light'; }).length,
      dark: THEMES.filter(function (item) { return item.scheme === 'dark' && !item.contrast; }).length,
      contrast: THEMES.filter(function (item) { return item.contrast; }).length,
    };

    /* ------------------------------------------------------------------ *
     * Locale dictionaries
     * ------------------------------------------------------------------ */

    var DICT_EN = {
      title: 'Rainglow themes',
      description: 'Pick a Rainglow palette for the whole interface. {count} themes, searchable and filterable; your choice is saved on this device and restored at startup.',
      pickerAria: 'Choose a Rainglow theme',
      currentFollow: 'System appearance',
      currentLight: 'Light',
      currentDark: 'Dark',
      currentOther: 'Custom theme',
      searchPlaceholder: 'Search themes, e.g. Heroku, Light, Contrast…',
      filterAll: 'All',
      filterLight: 'Light',
      filterDark: 'Dark',
      filterContrast: 'Contrast',
      builtinLabel: 'Built-in appearance:',
      followSystem: 'Follow system',
      light: 'Light',
      dark: 'Dark',
      contrast: 'Contrast',
      noResults: 'No matching themes',
      footer: '{shown} of {total} themes shown · click to try on · stays open · Esc closes',
      listAria: 'Rainglow theme list',
      optionsAria: 'Rainglow theme options',
      activeHint: 'Active',
    };
    var DICT_ZH = {
      title: 'Rainglow 主题',
      description: '为整个界面选择 Rainglow 配色：共 {count} 款，支持搜索与筛选。选择会保存在本机，启动时自动恢复。',
      pickerAria: '选择 Rainglow 主题',
      currentFollow: '跟随系统外观',
      currentLight: '浅色',
      currentDark: '深色',
      currentOther: '其他自定义主题',
      searchPlaceholder: '搜索主题，例如 Heroku、Light、Contrast…',
      filterAll: '全部',
      filterLight: '浅色',
      filterDark: '深色',
      filterContrast: '高对比',
      builtinLabel: '内置外观：',
      followSystem: '跟随系统',
      light: '浅色',
      dark: '深色',
      contrast: '高对比',
      noResults: '没有匹配的主题',
      footer: '显示 {shown} / {total} 款 · 点击即时换肤 · 面板保持展开 · Esc 收起',
      listAria: 'Rainglow 主题列表',
      optionsAria: 'Rainglow 主题选项',
      activeHint: '当前',
    };

    /* ------------------------------------------------------------------ *
     * Styles (theme-token only, plugin-prefixed)
     * ------------------------------------------------------------------ */

    var CSS = [
      '.rail-row{padding:16px 0;border-bottom:0.5px solid var(--dsw-alias-border-l2);}',
      '.rail-row-head{display:flex;align-items:center;justify-content:space-between;gap:24px;}',
      '.rail-row-text{min-width:0;}',
      '.rail-title{font-size:14px;line-height:20px;color:var(--dsw-alias-label-primary);}',
      '.rail-desc{margin-top:4px;color:var(--dsw-alias-label-secondary);font-size:12px;line-height:18px;}',
      '.rail-picker{display:inline-flex;align-items:center;gap:8px;max-width:280px;height:34px;padding:0 10px;border-radius:8px;border:0.5px solid var(--dsw-alias-border-l3);background:var(--dsw-alias-button-elevated-fill,var(--dsw-alias-bg-layer-2));color:var(--dsw-alias-label-primary);font-size:13px;cursor:pointer;flex:0 0 auto;}',
      '.rail-picker:hover{background:var(--dsw-alias-interactive-bg-hover);}',
      '.rail-picker:focus-visible,.rail-chip:focus-visible,.rail-option:focus-visible,.rail-builtin-btn:focus-visible{outline:2px solid var(--dsw-alias-state-business-primary);outline-offset:1px;}',
      '.rail-current-label{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}',
      '.rail-chevron{display:inline-flex;flex:0 0 auto;color:var(--dsw-alias-label-tertiary);transition:transform .15s ease;}',
      '.rail-chevron.is-open{transform:rotate(180deg);}',
      '.rail-current-swatch{width:14px;height:14px;border-radius:4px;border:0.5px solid var(--dsw-alias-border-l2);flex:0 0 auto;}',
      '.rail-panel{margin-top:12px;border:0.5px solid var(--dsw-alias-border-l3);border-radius:12px;background:var(--dsw-alias-bg-layer-1);padding:10px;}',
      '.rail-toolbar{display:flex;flex-wrap:wrap;gap:8px;align-items:center;}',
      '.rail-search{flex:1 1 180px;min-width:140px;height:32px;padding:0 10px;border-radius:8px;border:0.5px solid var(--dsw-alias-border-l3);background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary);font-size:13px;}',
      '.rail-search::placeholder{color:var(--dsw-alias-label-tertiary);}',
      '.rail-search:focus-visible{outline:none;border-color:var(--dsw-alias-border-selected);box-shadow:0 0 0 2px var(--dsw-alias-state-business-tertiary);}',
      '.rail-chips{display:inline-flex;gap:6px;flex-wrap:wrap;}',
      '.rail-chip{height:28px;padding:0 10px;border-radius:999px;border:0.5px solid var(--dsw-alias-border-l2);background:transparent;color:var(--dsw-alias-label-secondary);font-size:12px;cursor:pointer;white-space:nowrap;}',
      '.rail-chip:hover{background:var(--dsw-alias-interactive-bg-hover);}',
      '.rail-chip.is-active{background:var(--dsw-alias-state-business-tertiary);color:var(--dsw-alias-state-business-primary);border-color:var(--dsw-alias-border-selected);}',
      '.rail-chip-count{margin-left:4px;opacity:.75;}',
      '.rail-builtin{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin-top:10px;padding-bottom:8px;border-bottom:0.5px solid var(--dsw-alias-border-l2);font-size:12px;color:var(--dsw-alias-label-tertiary);}',
      '.rail-builtin-btn{height:26px;padding:0 10px;border-radius:999px;border:0.5px solid var(--dsw-alias-border-l2);background:transparent;color:var(--dsw-alias-label-primary);font-size:12px;cursor:pointer;}',
      '.rail-builtin-btn:hover{background:var(--dsw-alias-interactive-bg-hover);}',
      '.rail-builtin-btn.is-current{border-color:var(--dsw-alias-border-selected);color:var(--dsw-alias-state-business-primary);}',
      '.rail-list{margin-top:8px;max-height:300px;overflow-y:auto;display:flex;flex-direction:column;gap:2px;padding-right:2px;}',
      '.rail-option{display:flex;align-items:center;gap:10px;min-height:34px;padding:3px 8px;border:none;border-radius:8px;background:transparent;color:var(--dsw-alias-label-primary);font-size:13px;line-height:18px;text-align:left;cursor:pointer;flex:0 0 auto;}',
      '.rail-option:hover{background:var(--dsw-alias-interactive-bg-hover);}',
      '.rail-option.is-selected{background:var(--dsw-alias-interactive-bg-active);}',
      '.rail-option-label{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}',
      '.rail-swatches{display:inline-flex;flex:0 0 auto;border-radius:5px;overflow:hidden;border:0.5px solid var(--dsw-alias-border-l2);}',
      '.rail-swatches i{display:block;width:11px;height:16px;}',
      '.rail-badge{flex:0 0 auto;font-size:11px;line-height:16px;padding:0 6px;border-radius:999px;background:var(--dsw-alias-state-warn-tertiary);color:var(--dsw-alias-state-warn-label);}',
      '.rail-scheme{flex:0 0 30px;font-size:11px;color:var(--dsw-alias-label-tertiary);text-align:right;}',
      '.rail-active-mark{flex:0 0 auto;font-size:11px;color:var(--dsw-alias-state-business-primary);}',
      '.rail-empty{padding:18px 8px;text-align:center;color:var(--dsw-alias-label-tertiary);font-size:12px;}',
      '.rail-foot{margin-top:8px;font-size:11px;line-height:16px;color:var(--dsw-alias-label-tertiary);}',
      '@media (max-width:560px){.rail-row-head{flex-wrap:wrap;gap:10px;}.rail-picker{max-width:100%;}}',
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

    /* ------------------------------------------------------------------ *
     * Settings row component
     * ------------------------------------------------------------------ */

    function SwatchRow(props) {
      return h('span', { className: 'rail-swatches', 'aria-hidden': true },
        props.colors.map(function (color, index) {
          return h('i', { key: index, style: { background: color } });
        }));
    }

    function Chevron() {
      return h('svg', { width: 10, height: 10, viewBox: '0 0 10 10', fill: 'none', 'aria-hidden': true },
        h('path', { d: 'M2 3.5 5 6.5 8 3.5', stroke: 'currentColor', strokeWidth: 1.4, strokeLinecap: 'round', strokeLinejoin: 'round' }));
    }

    function builtinLabel(t, preference) {
      if (preference === 'system') return t('currentFollow');
      if (preference === 'light') return t('currentLight');
      if (preference === 'dark') return t('currentDark');
      return t('currentOther');
    }

    function RainglowRow(props) {
      var t = props.t;
      var preference = props.useTheme(function (snapshot) { return snapshot.preference; });
      var state = React.useState(false);
      var open = state[0];
      var setOpen = state[1];
      var queryState = React.useState('');
      var query = queryState[0];
      var setQuery = queryState[1];
      var filterState = React.useState('all');
      var filter = filterState[0];
      var setFilter = filterState[1];
      var pickerRef = React.useRef(null);
      var listRef = React.useRef(null);
      var restoreFocus = React.useRef(false);

      React.useEffect(function () {
        if (!open && restoreFocus.current) {
          restoreFocus.current = false;
          if (pickerRef.current) pickerRef.current.focus();
        }
      }, [open]);

      React.useEffect(function () {
        if (!open || !listRef.current) return;
        var list = listRef.current;
        var selected = list.querySelector('.rail-option.is-selected');
        if (!selected) return;
        var listRect = list.getBoundingClientRect();
        var itemRect = selected.getBoundingClientRect();
        if (itemRect.top < listRect.top) list.scrollTop -= (listRect.top - itemRect.top) + 4;
        else if (itemRect.bottom > listRect.bottom) list.scrollTop += (itemRect.bottom - listRect.bottom) + 4;
      }, [open]);

      var activeTheme = THEME_BY_ID[preference];
      var currentLabel = activeTheme ? activeTheme.label : builtinLabel(t, preference);
      var currentColors = activeTheme ? activeTheme.swatch : [preference === 'dark' ? '#1b1b24' : '#f7f7fc', '#7873ae', '#585480'];

      var normalized = query.trim().toLowerCase();
      var filtered = SORTED_THEMES.filter(function (item) {
        if (filter === 'light' && item.scheme !== 'light') return false;
        if (filter === 'dark' && (item.scheme !== 'dark' || item.contrast)) return false;
        if (filter === 'contrast' && !item.contrast) return false;
        if (!normalized) return true;
        return (item.label + ' ' + item.id).toLowerCase().indexOf(normalized) !== -1;
      });

      function choose(id) {
        props.applyTheme(id);
      }
      function chooseBuiltin(value) {
        props.applyPreference(value);
      }
      function onKeyDown(event) {
        if (event.key === 'Escape') {
          event.preventDefault();
          event.stopPropagation();
          restoreFocus.current = true;
          setOpen(false);
        }
      }

      var chips = [
        { id: 'all', label: t('filterAll'), count: COUNTS.all },
        { id: 'light', label: t('filterLight'), count: COUNTS.light },
        { id: 'dark', label: t('filterDark'), count: COUNTS.dark },
        { id: 'contrast', label: t('filterContrast'), count: COUNTS.contrast },
      ];
      var builtins = [
        { id: 'system', label: t('followSystem') },
        { id: 'light', label: t('light') },
        { id: 'dark', label: t('dark') },
      ];

      return h('div', { className: 'rail-row' },
        h('div', { className: 'rail-row-head' },
          h('div', { className: 'rail-row-text' },
            h('div', { className: 'rail-title' }, t('title')),
            h('div', { className: 'rail-desc' }, t('description', { count: THEMES.length }))
          ),
          h('button', {
            ref: pickerRef,
            type: 'button',
            className: 'rail-picker',
            'aria-haspopup': 'true',
            'aria-expanded': open,
            'aria-controls': open ? 'dsh-rainglow-panel' : undefined,
            'aria-label': t('pickerAria'),
            onClick: function () { setOpen(!open); },
          },
            h('span', { className: 'rail-current-swatch', style: { background: 'linear-gradient(135deg,' + currentColors[0] + ' 0 50%,' + currentColors[2] + ' 50% 100%)' } }),
            h('span', { className: 'rail-current-label' }, currentLabel),
            h('span', { className: 'rail-chevron' + (open ? ' is-open' : '') }, h(Chevron))
          )
        ),
        open ? h('div', { id: 'dsh-rainglow-panel', className: 'rail-panel', role: 'group', 'aria-label': t('optionsAria'), onKeyDown: onKeyDown },
          h('div', { className: 'rail-toolbar' },
            h('input', {
              className: 'rail-search',
              type: 'search',
              value: query,
              placeholder: t('searchPlaceholder'),
              'aria-label': t('searchPlaceholder'),
              autoFocus: true,
              onChange: function (event) { setQuery(event.target.value); },
            }),
            h('div', { className: 'rail-chips' }, chips.map(function (chip) {
              return h('button', {
                key: chip.id,
                type: 'button',
                className: 'rail-chip' + (filter === chip.id ? ' is-active' : ''),
                'aria-pressed': filter === chip.id,
                onClick: function () { setFilter(chip.id); },
              }, chip.label, h('span', { className: 'rail-chip-count' }, String(chip.count)));
            }))
          ),
          h('div', { className: 'rail-builtin' },
            h('span', null, t('builtinLabel')),
            builtins.map(function (item) {
              return h('button', {
                key: item.id,
                type: 'button',
                className: 'rail-builtin-btn' + (preference === item.id ? ' is-current' : ''),
                'aria-pressed': preference === item.id,
                onClick: function () { chooseBuiltin(item.id); },
              }, item.label);
            })
          ),
          filtered.length === 0
            ? h('div', { className: 'rail-empty', role: 'status' }, t('noResults'))
            : h('div', { ref: listRef, className: 'rail-list', role: 'group', 'aria-label': t('listAria') }, filtered.map(function (item) {
              var selected = preference === item.id;
              return h('button', {
                key: item.id,
                type: 'button',
                'aria-pressed': selected,
                className: 'rail-option' + (selected ? ' is-selected' : ''),
                onClick: function () { choose(item.id); },
              },
                h(SwatchRow, { colors: item.swatch }),
                h('span', { className: 'rail-option-label' }, item.label),
                selected ? h('span', { className: 'rail-active-mark' }, t('activeHint')) : null,
                item.contrast ? h('span', { className: 'rail-badge' }, t('contrast')) : null,
                h('span', { className: 'rail-scheme' }, item.scheme === 'light' ? t('light') : t('dark'))
              );
            })),
          h('div', { className: 'rail-foot' }, t('footer', { shown: filtered.length, total: THEMES.length }))
        ) : null
      );
    }

    /* ------------------------------------------------------------------ *
     * Persistence + plugin
     * ------------------------------------------------------------------ */

    function readSaved() {
      try {
        if (typeof window === 'undefined' || !window.localStorage) return null;
        return window.localStorage.getItem(STORAGE_KEY);
      } catch (error) {
        return null;
      }
    }

    function writeSaved(value) {
      try {
        if (typeof window === 'undefined' || !window.localStorage) return;
        window.localStorage.setItem(STORAGE_KEY, value);
      } catch (error) { /* storage unavailable: the choice lasts for this page only */ }
    }

    function isOurTheme(id) {
      return typeof id === 'string' && id.indexOf(THEME_PREFIX) === 0 && !!THEME_BY_ID[id];
    }

    /* Shared ownership key: the most recently selected theme pack owns the active
     * third-party theme and is the only one that re-asserts it after host adoption. */
    var FAMILY_KEY = 'dsh.theme.family';
    var FAMILY_ID = 'dsh-theme-rainglow';
    var RESUME_KEY = 'dsh.theme.resume.rainglow';
    var RESUME_WINDOW_MS = 2000;

    function readFamily() {
      try {
        if (typeof window === 'undefined' || !window.localStorage) return null;
        return window.localStorage.getItem(FAMILY_KEY);
      } catch (error) {
        return null;
      }
    }

    function writeFamily(value) {
      try {
        if (typeof window === 'undefined' || !window.localStorage) return;
        window.localStorage.setItem(FAMILY_KEY, value);
      } catch (error) { /* storage unavailable: ownership lasts for this page only */ }
    }

    function writeResume(value) {
      try {
        if (typeof window === 'undefined' || !window.localStorage) return;
        window.localStorage.setItem(RESUME_KEY, value);
      } catch (error) { /* storage unavailable */ }
    }

    function readResume() {
      try {
        if (typeof window === 'undefined' || !window.localStorage) return 0;
        return Number(window.localStorage.getItem(RESUME_KEY) || 0) || 0;
      } catch (error) {
        return 0;
      }
    }

    function familyOfTheme(id) {
      if (typeof id !== 'string') return null;
      if (id.indexOf('rainglow-') === 0) return FAMILY_ID;
      if (id.indexOf('synthwave-') === 0) return 'dsh-theme-synthwave';
      return null;
    }

    var DICTIONARIES = { zh: DICT_ZH, en: DICT_EN, ja: DICT_EN, es: DICT_EN, fr: DICT_EN, de: DICT_EN, ru: DICT_EN, pt: DICT_EN };

    return {
      name: 'rainglow-themes',
      inject: ['theme', 'slots', 'locale', 'configForms'],
      apply: function (ctx) {
        var theme = ctx.theme;
        var controller = null;

        ctx.effect(function () {
          return ctx.locale.register(LOCALE_NS, DICTIONARIES);
        }, 'rainglow-themes: dictionaries');

        ctx.effect(installCss, 'rainglow-themes: settings row styles');

        ctx.effect(function () {
          var previous = theme.getTheme().preference;
          var form = ctx.configForms.get('ui-theme');
          var saved = readSaved();
          var desired = null;
          var initialised = false;
          var restoring = false;
          var changeSeq = 0;
          var adoptEchoPending = false;
          var adoptEchoTimer = null;
          var disposers = [];
          var offTheme = null;
          var offForm = null;

          function builtin(id) { return id === 'system' || id === 'light' || id === 'dark'; }

          /* Refuse to register anything when another plugin already owns one of our ids. */
          var taken = {};
          theme.getTheme().themes.forEach(function (item) { taken[item.id] = true; });
          var conflicts = REGISTERABLE.filter(function (item) { return taken[item.id]; }).map(function (item) { return item.id; });
          if (conflicts.length > 0) {
            throw new Error('dsh-theme-rainglow: theme id(s) already registered by another plugin: '
              + conflicts.slice(0, 3).join(', ') + (conflicts.length > 3 ? ' (+' + (conflicts.length - 3) + ' more)' : ''));
          }
          try {
            REGISTERABLE.forEach(function (item) {
              disposers.push(theme.register({ id: item.id, colorScheme: item.scheme, tokens: item.tokens }));
            });
          } catch (error) {
            for (var rollback = disposers.length - 1; rollback >= 0; rollback--) {
              try { disposers[rollback](); } catch (ignored) { /* keep unwinding */ }
            }
            throw error;
          }

          function planFromForm() {
            var snap = form.getSnapshot();
            var fam = readFamily();
            /* Hot reload (or a very quick re-enable) right after this pack disposed while owning the theme. */
            if (fam !== FAMILY_ID && saved && isOurTheme(saved)) {
              var stamp = readResume();
              if (stamp > 0 && Date.now() - stamp < RESUME_WINDOW_MS) return saved;
            }
            if (fam === FAMILY_ID) {
              if (saved && isOurTheme(saved)) return saved;
              if (saved && builtin(saved)) return saved;
              return DEFAULT_THEME_ID;
            }
            if (fam) return null; /* built-in or another theme pack owns the theme: stay passive until the picker is used */
            /* No family recorded yet (first run, or upgrading from the single-pack build). */
            if (saved && isOurTheme(saved)) return saved;
            if (saved && builtin(saved)) return saved;
            if (saved === null || saved === undefined) {
              /* No saved choice on this device: respect an explicit durable Appearance preference. */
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
            if (readFamily() === FAMILY_ID && desired && isOurTheme(desired)) {
              /* ThemeRuntime.adopt() resets third-party themes to the durable built-in
               * value whenever the ui-theme section refreshes (including font changes).
               * Put the user's Rainglow choice back on top only while this pack owns the theme. */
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
            var durable = snap.value && snap.value.preference;
            var fam = readFamily();
            if (builtin(current) && builtin(durable) && durable === current && current !== desired) {
              /* Durable Appearance preference changed elsewhere (or was adopted) with no pack owning it. */
              if (fam === 'builtin' || fam === null || fam === undefined) {
                desired = current;
                writeSaved(current);
              }
            }
          }

          /* Initialise now when the settings namespace is already loaded (HMR / late load),
           * otherwise wait for the first ready snapshot so host adoption cannot race us. */
          syncFromForm();

          if (typeof form.subscribe === 'function') offForm = form.subscribe(syncFromForm);

          offTheme = ctx.on('theme/change', function (snapshot) {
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
            /* A genuine Appearance click keeps the theme on `next`. A host adoption is
             * followed synchronously by syncFromForm() re-asserting the saved Rainglow
             * theme, so only persist `next` when it still stands after that stack. */
            Promise.resolve().then(function () {
              if (restoring || seq !== changeSeq) return;
              if (theme.getTheme().preference !== next) return;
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
        }, 'rainglow-themes: register, restore and persist the palette');

        ctx.slots.inject('settings.general.item', function () {
          return ctx.slots.register({
            name: 'settings.general.item',
            id: 'rainglow-themes',
            order: 12,
            locale: LOCALE_NS,
            inject: function () {
              return {
                applyTheme: function (id) { if (controller) controller.applyTheme(id); },
                applyPreference: function (value) { if (controller) controller.applyPreference(value); },
              };
            },
          }, RainglowRow);
        });
      },
    };
  },
});
