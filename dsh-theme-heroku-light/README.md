# dsh-theme-heroku-light

把 VS Code 扩展 [Rainglow](https://github.com/rainglow/vscode)（`daylerees.rainglow`）里的 **Heroku Light** 主题移植为 DeepSeek Harness（DSH）客户端主题插件。截图里选中的 `Heroku Light (rainglow)` 对应扩展内 `themes/heroku-light.json`。

- 主题 id：`rainglow-heroku-light`（`colorScheme: 'light'`）
- 注册方式：Client 端 `ctx.theme.register({ id, colorScheme, tokens })`，即 DSH 官方的第三方主题入口；令牌由宿主主题服务以内联 CSS 变量写到 `body` 上，不替换任何 DSH 组件或样式表
- 令牌规模：180 个 —— 135 个 `--dsw-alias-*` 全覆盖、14 个 `--dsw-specific-*` / 菜单表面令牌、11 个 `--shiki-*` 语法令牌，另含 onboarding、thinking 渐变、以及若干组件直接读取但默认样式表未声明的别名

## 安装

已经在当前 profile 通过插件管理器的 `install_bundle` 安装（指向本目录的链接），无需再次操作。手动安装时：

1. 打开 DSH 的 **插件（Plugins）** 页面
2. 选择 **添加插件 / Add plugin**，目标填本目录的绝对路径：`/Users/guoguoguo/Desktop/my-dsh-plugins/dsh-theme-heroku-light`
3. 在插件列表确认 `Heroku Light 主题` 已启用

安装后立即在已连接的页面生效（Client HMR）；重启 DSH 后也保持启用。要求 `engines.dsh: ^0.4.0-rc.1`（当前运行版本 0.4.0-rc.1）。

## 使用行为

| 操作 | 结果 |
|---|---|
| 启用插件 / 打开 DSH | 注册 `rainglow-heroku-light` 并调用 `setTheme`，整个界面切到 Heroku Light |
| 在 设置 → 通用 → 外观 选择 浅色 / 深色 / 跟随系统 | 以你的选择为准；插件不抢回主题。重新加载页面后插件会再次应用 Heroku Light |
| 关闭插件 | 若当前仍是 Heroku Light，注销主题并恢复启用前的偏好（`light` / `dark` / `system`）；若期间你已手动换过主题，则保留你的选择 |
| 插件热更新（HMR） | 旧实例清理 → 恢复原偏好 → 新实例注册并应用 |

## 调色板映射

来源：`themes/heroku-light.json`（`colors` 130 项、`tokenColors` 54 条）。

| 角色 | Heroku Light 源色 | 写入的 DSH 令牌（示例） |
|---|---|---|
| 主背景 | `editor.background` `#f7f7fc` | `--dsw-alias-bg-base` |
| 侧栏 | `sideBar.background` `#e4e4f5` | `--dsw-specific-sidebar-fill`、`--dsw-specific-sidebar-nav-item-active` `#bfbfe7` |
| 抬起表面 | `#ffffff` / `dropdown.background` `#f0f0f9` / `panel.background` `#e8e8f6` | `--dsw-alias-bg-layer-1/2/3`、`--dsw-alias-bg-overlay` |
| 主文字 | `editor.foreground` `#1b1b24` | `--dsw-alias-label-primary`、`--dsw-alias-brand-text` |
| 次级 / 三级文字 | `#505067` / `#747497` | `--dsw-alias-label-secondary` / `--dsw-alias-label-tertiary` |
| 边框 | `#e1e1f4` → `#d2d2ee` → `#cacaeb` → `#adade0` | `--dsw-alias-border-l1/l2/l3/l4` |
| 主强调（主按钮、状态栏） | `extensionButton.prominentBackground` / `statusBar.background` / `badge.background` `#585480` | `--dsw-alias-brand-primary`、`--dsw-alias-button-primary-fill`、`--dsw-alias-state-business-primary` |
| 次强调（选中项、普通按钮） | `list.activeSelectionBackground` / `button.background` `#7873ae` | `--dsw-alias-button-info-fill`、`--dsw-alias-button-ghost-active-border`、`--dsw-alias-border-selected`、`--dsw-alias-trajectory-accent` |
| 悬停 | `extensionButton.prominentHoverBackground` `#6f6a9d`；`editor.lineHighlightBackground` `#ececf8` | `--dsw-alias-button-primary-hover`、`--dsw-alias-interactive-bg-hover-solid` |
| 成功 / 插入 | `editorGutter.addedBackground` `#59a50b`、字符串 `#6daf36` | `--dsw-alias-state-success-primary/secondary`、`--dsw-alias-file-diff-added-marker` |
| 警告 / 修改 | `editorGutter.modifiedBackground` `#c48405`、`#f7b83d` | `--dsw-alias-state-warn-primary/secondary` |
| 错误 / 删除 | `gitDecoration.deletedResourceForeground` `#a30e29`、`#ba0e2e`、`#e61f44` | `--dsw-alias-state-error-primary/secondary`、`--dsw-alias-file-diff-deleted-marker` |
| 完成 / 冲突 | `gitDecoration.conflictingResourceForeground` `#6a1faf` | `--dsw-alias-state-done-primary` |
| 代码高亮 | 关键字/常量 `#7873ae`、字符串/数字 `#6daf36`、注释 `#505067`、函数 `#b0add3`、链接/标签 `#585480`、参数 `#1b1b24` | `--shiki-token-keyword/constant/string/comment/function/link/parameter…` |
| 代码块底色 | `#f0f0f9`（`editor.lineHighlightBackground` 邻色 `#ececf8` 作条带） | `--dsw-alias-markdown-code-block`、`--shiki-background` |
| 终端 | 底色 `#f7f7fc`、前景 `#1b1b24`（xterm 由主题取计算后的背景/前景） | 经 `--dsw-alias-bg-base` / `--dsw-alias-label-primary` 自动生效 |
| 悬浮卡 / Toast / Tooltip | 深墨 `#262633`、靛紫 `#585480`、白字 | `--dsw-alias-hovercard-*`、`--dsw-alias-toast-*`、`--dsw-alias-tooltip-*` |

完整逐项对应关系见 [`client.js`](./client.js) 的 `TOKENS` 对象（按用途分组并带注释）。

## 文件

| 文件 | 作用 |
|---|---|
| `package.json` | bundle 清单：`dsh.bundle.patch`、`dsh.client`（`platform: web`、`immediately`、`inject: ["@deepseek-ai/dsh-client-ui-theme"]`）、`engines.dsh` |
| `cordis.patch.yml` | 插入 Host 行 `heroku-light-theme` → `dsh-theme-heroku-light` |
| `index.js` | Host 侧空实现（主题完全由 Client 侧负责） |
| `client.js` | 主题实现：`TOKENS` + 注册/应用/清理恢复 |
| `locale/en.json`、`locale/zh.json` | 插件管理器中的标题、描述、详情文档指针 |
| `docs/DETAIL.md`、`docs/DETAIL.zh.md`、`docs/preview.svg` | 详情页单图（16:9，无文字、无脚本，明暗底色均可读） |
| `icon.svg` | 原创图标：三张扇形展开的色卡（36×36，透明底） |
| `test/verify.mjs` | 离线校验：清单、注册/恢复语义、令牌覆盖率、显示资源 |
| `THIRD-PARTY-NOTICES.md` | Rainglow 的 MIT 许可与署名 |

## 验证

```bash
cd /Users/guoguoguo/Desktop/my-dsh-plugins/dsh-theme-heroku-light
node --check client.js && node --check index.js
node test/verify.mjs
```

当前结果（7/7）：

```
PASS  package manifest and exports — manifest ok, engines.dsh ^0.4.0-rc.1
PASS  client registers a light theme with tokens — 180 tokens registered
PASS  apply activates the theme and disposal restores the previous preference — restores dark / light / system
PASS  disposal does not override a theme the user picked meanwhile — user choice kept
PASS  re-applying after disposal works (HMR / toggle) — register → dispose → register ok
PASS  DSH alias-token coverage (installed ui-theme stylesheet) — 135/135 alias, 11/11 shiki, 14/14 specific
PASS  display resources and locale metadata — icon + preview + en/zh metadata ok
```

离线校验之外，安装后在已连接的 DSH 页面里以实际渲染为准；`test/verify.mjs` 从当前安装的 `@deepseek-ai/dsh-client-ui-theme/src/styles/` 读取令牌清单，DSH 升级后重跑即可知道是否需要补令牌。

## 已知边界

- **只走公开的主题扩展面**：`ctx.theme.register` 的 `tokens` 是“同名的 CSS 变量覆盖”。DSH 中颜色由 `--dsw-alias-*` / `--dsw-specific-*` / `--shiki-*` 驱动的部分全部随主题变化；组件里写死的非令牌颜色（少数插图细节、第三方品牌图形）不在此列。
- **xterm 的 16 个 ANSI 色**不是 DSH 主题令牌，终端由 xterm 默认调色板绘制；终端背景、前景、光标、选区跟随 `--dsw-alias-bg-base` / `--dsw-alias-label-primary` 切换。VS Code 主题里的 `terminal.ansi*` 未单独映射。
- **强调色取舍**：DSH 的 `brand-primary` / 主按钮填充取 VS Code 的 `extensionButton.prominentBackground` `#585480`（而不是普通 `button.background` `#7873ae`），悬停 `#6f6a9d` 取自 `extensionButton.prominentHoverBackground`；这样白字对比度约 7.0:1。`#7873ae` 用作次强调（信息按钮、选中描边、轨迹强调）。
- **界面文字对比度**：主文字 `#1b1b24`（对 `#f7f7fc` 约 16.0:1）、次级文字 `#505067`（约 7.3:1）、侧栏 `#1b1b24`（对 `#e4e4f5` 约 13.6:1）与主按钮白字（约 7.0:1）都达到 WCAG AA。三级文字 `#747497`（约 4.2:1）、说明文字 `#9a9ad9`（约 2.5:1）以及语义状态色（`#59a50b`、`#c48405`）沿用原主题的弱化色调，与 DSH 默认浅色主题的 caption/状态色处于同一量级；如需更强可读性，把 `--dsw-alias-label-tertiary`、`--dsw-alias-label-caption` 改为 `#505067` 即可。
- **代码高亮对比度按原主题保留**：Heroku Light 的 `entity.name.function` 是 `#b0add3`、字符串 `#6daf36`、关键字/常量 `#7873ae`，在 `#f7f7fc` 浅底上对比度分别约为 1.9 / 2.4 / 3.8，这是该主题在 VS Code 中的原貌，不是映射错误。若想提升可读性，只改 `client.js` 的 Shiki 令牌即可，例如 `--shiki-token-function: #585480`、`--shiki-token-string: #4f8f1f`、`--shiki-token-keyword: #585480`。
- **字体**：Rainglow 不附带字体，本插件不改字体族与字号，沿用 DSH 的字体设置。
- **外观设置卡片**：DSH 的 设置 → 通用 → 外观 只列出 浅色 / 深色 / 跟随系统 三张卡；第三方主题 id 是进程内扩展，不会写入内置设置 schema。因此插件采用“启用即生效”的方式，没有额外添加设置行。

## 许可

本插件代码以 MIT 许可发布。Heroku Light 配色源自 Dayle Rees 的 Rainglow（MIT），署名与许可全文见 `THIRD-PARTY-NOTICES.md`。
