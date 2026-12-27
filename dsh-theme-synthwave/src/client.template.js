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
    var THEMES = /*__SYNTHWAVE_THEMES__*/null;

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
