# dsh-theme-rainglow

把 VS Code 扩展 **Rainglow**（`daylerees.rainglow@1.5.2`）的 **全部 325 款主题**搬进 DeepSeek Harness（DSH）。本插件取代之前的单主题插件 `dsh-theme-heroku-light`：Heroku Light 手工精调的 185 个令牌继续沿用（原 180 个中 `--dsw-alias-state-warn-label` 为可读性由 `#c48405` 调深为 `#966504`，另补 5 个 macOS 窗口态侧栏令牌），其余 324 款由统一映射器从原始主题 JSON 生成。

![Rainglow 主题选择器示意](docs/preview.svg)

## 一览

| 项 | 内容 |
|---|---|
| 主题数 | **325** = 109 款浅色 + 109 款深色 + 107 款高对比（Contrast） |
| 主题 id | `rainglow-<文件名>`，例如 `rainglow-heroku-light`、`rainglow-absent`、`rainglow-absent-contrast` |
| 每款令牌 | **185** 个：146 个 `--dsw-alias-*`（135 个 DSH 声明 + 7 个组件直读别名 + 4 个 onboarding 别名）、23 个 `--dsw-specific-*`/菜单表面（含 5 个 macOS 窗口态毛玻璃侧栏令牌：主题色 tint + 4 个强调色 wash）、11 个 `--shiki-*`、5 个渐变与思考渐淡值 |
| 明暗判定 | 按 `editor.background` 相对亮度计算，不盲信文件里的 `type`（`friction-light.json` 标成 `dark` 但底色为白，已正确归为浅色） |
| 选择界面 | 设置 → 通用 → **Rainglow 主题**：可搜索、按 全部/浅色/深色/高对比 筛选、点击即时生效；原生按钮列表 + `aria-pressed`，Esc 关闭并把焦点还给选择按钮 |
| 持久化 | 选择写入 `localStorage`（本包键 `dsh.rainglow.selected`，主题家族归属键 `dsh.theme.family`），启动时恢复；在 设置 → 外观 里选择 浅色/深色/跟随系统 也会被记住，不会在重载或宿主设置刷新后被抢回 |
| 默认主题 | `rainglow-heroku-light`（首次启用、本机无保存选择、且宿主也没有显式保存的内置外观偏好时应用） |
| 兼容版本 | `engines.dsh: ^0.4.0-rc.1`（当前运行版本 0.4.0-rc.1） |
| 构建产物 | `client.js` ≈ 536 KiB（含 478 KiB 源调色板），`themes.source.json` ≈ 478 KiB |

## 安装

1. 打开 DSH 的 **插件（Plugins）** 页面，选择 **添加插件 / Add plugin**
2. 目标填 `github:yasin0324/dsh-theme-rainglow`（也可填本机克隆目录的绝对路径）
3. 确认插件列表里的 **Rainglow 主题合集** 已启用

命令行等价写法：`dsh plugin --profile <profile> add github:yasin0324/dsh-theme-rainglow`。

> 旧的 `dsh-theme-heroku-light` 与本插件注册的主题 id 有重叠，二者只能启用其一；合集已包含并改进它，本机已卸载旧插件并从仓库移除。若检测到任何 id 已被其他插件占用，本插件会在注册任何主题之前直接报错，不会留下半注册状态。

## 使用

1. 打开 **设置 → 通用**，在「外观」「字体大小」下方找到 **Rainglow 主题** 一行，右侧按钮显示当前主题名与双色色块。
2. 点击按钮展开面板：
   - **搜索框**：输入 `heroku`、`light`、`contrast`、`dracula` 等即时过滤（匹配名称与 id，忽略大小写）；
   - **筛选**：全部 325 / 浅色 109 / 深色 109 / 高对比 107；
   - **主题列表**：每行 5 色色卡 + 名称 + 当前标记 + 高对比徽标 + 浅色/深色标签；**点击立即应用但面板保持展开**，可以一款一款连续点选、当场比较效果（滚动位置保持）；
   - **内置外观**：跟随系统 / 浅色 / 深色 三个小按钮，可随时退出 Rainglow 主题（同样保持面板展开，方便继续对比）；
   - 再次点击右侧选择按钮或按 **Esc** 才收起面板；按 Esc 收起时键盘焦点自动回到选择按钮；重新展开时会自动滚动到当前主题所在行。
3. 选择即时生效并自动保存；下次启动 DSH 时自动恢复。

### 行为表（含宿主 `adopt()` 竞态处理）

DSH 的 `ui-theme` 设置是异步加载的，而且每次宿主设置快照刷新（包括改字号、字体、连接重置）时，`ThemeRuntime.adopt()` 都会把第三方主题偏好重置为宿主里保存的内置值。插件对此做了显式处理：

| 场景 | 结果 |
|---|---|
| 启动时宿主设置尚未加载（`status: loading`） | 先注册 325 款主题但不抢设主题；等 `ui-theme` 首个 `ready` 快照（宿主完成 adopt）后再按保存值应用 |
| 首次启用、本机无保存记录 | 若 `dsh.theme.family` 已被另一个主题包（如 Synthwave）持有 → 保持被动，不抢主题；否则若宿主 `ui-theme` 的 `user` 层已有显式 `preference`（你之前在 外观 里亲手选过浅色/深色/跟随系统）→ 尊重它并记住；都没有才应用 `rainglow-heroku-light` |
| 在 Rainglow 选择器里选主题 | `desired = id`，写 `localStorage`，`ctx.theme.setTheme(id)` 即时生效；面板不收起，可连续试色，仅再次点击选择按钮或按 Esc 收起 |
| 在 Rainglow 选择器里点内置外观 | `desired = 内置值`，写 `localStorage` 并调用 `setTheme`（宿主同步持久化） |
| 在 设置 → 外观 点 浅色 / 深色 / 跟随系统 | 视为真实用户选择：微任务里确认偏好仍停在该内置值后写入 `localStorage`；重载后保持内置，插件不抢回 |
| 宿主设置快照刷新导致 `adopt()` 把偏好重置为内置值 | 插件的 `configForms` 订阅者在同一次同步流程里发现 `desired` 仍是 Rainglow 主题，立即 `setTheme(desired)` 放回；延迟写入检查看到偏好已恢复，不会把内置回退误存成用户选择 |
| 宿主自己排队的写入（改字号/字体）落定后才 `adopt()` | 表单快照先到（此时 `adopt()` 因 `pendingWrites > 0` 跳过），插件在仍是归属者时记下「回声待定」；写入落定后 `adopt()` 在 `finally` 里重置偏好并发出 `theme/change`（无新表单通知），监听器凭回声标记立即把 Rainglow 主题 `setTheme` 回来，不把内置回退写进保存值 |
| 重载页面 / 重启 DSH（有保存的 Rainglow id） | 等宿主就绪后应用保存的主题；之后任何 adopt 回退都会被同步拉回 |
| 重载页面 / 重启 DSH（保存的是内置值） | 保持该内置外观；`desired` 为内置值时不主动套用 Rainglow |
| 关闭插件 | 先解绑主题/设置监听并清除回声定时器；仅当当前仍是 Rainglow 主题时注销 325 款主题、恢复启用前的偏好，并**释放归属**（启用前若是 Synthwave 主题则交还 `dsh-theme-synthwave`，否则置为 `builtin`），同时写 2 秒恢复时间戳。窗口内热更新/立即重新启用会按保存值重新认领；超时后保持被动，点选主题再接管 |
| 插件热更新（HMR） | 旧实例清理 → 恢复原偏好 → 新实例按保存值重新注册并应用 |
| 另一个窗口/会话改了内置外观 | 宿主快照到达后 adopt 到新内置值；`desired` 为内置值时跟随并更新保存值 |

### 与 Synthwave 主题合集共存

本包与 [`dsh-theme-synthwave`](../dsh-theme-synthwave) 可同时启用，用共享键 `dsh.theme.family` 决定谁是当前生效的主题包（值为 `dsh-theme-rainglow`、`dsh-theme-synthwave` 或 `builtin`）：

- 在谁的界面里选了主题，归属就归谁：`family` 更新为该包；只有归属包会在宿主 `adopt()` 回退后把保存的第三方主题同步拉回，另一个包保持被动，不抢主题。
- 本包在归属为 `builtin` 或另一个主题包时**始终被动**——即使本包从未保存过选择，新装/新启用也不会在加载时接管当前主题；点它的主题或卡片才认领归属。只有当宿主没有任何归属记录且没有其他主题包时，本包才按原规则应用默认主题。
- 在 外观 里点 跟随系统/浅色/深色：两包的监听都会把 `family` 置为 `builtin`，重载后保持内置外观。
- 卸载/禁用正在生效的包会恢复启用前的偏好并**交接归属**（交还给恢复后的主题所属包，或置为 `builtin`），并写入 2 秒内的恢复时间戳：该窗口内的热更新或立即重新启用由同包按保存值重新认领；超过窗口则按新加载处理（被动）。
- 与不参与该协议的第三方主题插件同时启用时，行为取决于加载顺序。

## 映射原理

`client.js` 在加载时用 `buildTokens(theme)` 从每款主题的 `colors`（130 个键）和 `tokenColors`（9 个语法作用域）推导出 185 个 DSH 令牌。

**锚点来源（VS Code 主题字段）**

| DSH 角色 | 来源 |
|---|---|
| 基础表面 / 文字 | `editor.background`、`editor.foreground` |
| 主强调（主按钮、状态、聚焦） | `extensionButton.prominentBackground`（回退 `focusBorder`/`statusBar.background`） |
| 次强调（普通按钮、选中描边、轨迹） | `button.background`（回退 `focusBorder`） |
| 主按钮悬停 | `extensionButton.prominentHoverBackground` |
| 侧栏 | `sideBar.background`；选中项 `sideBarSectionHeader.background` |
| 成功 / 错误 / 警告 / 完成 | `editorGutter.added/modified/deletedBackground`、`gitDecoration.*`、`editorOverviewRuler.*` |
| 链接 | `editorLink.activeForeground` |
| 代码高亮 | `tokenColors`：comment、string、constant.numeric、constant.language、keyword、entity.name.function、variable.parameter、entity.name.tag、markdown link |

**推导规则（随浅色/深色自动切换方向）**

- 抬升表面：`bg-layer-1/2/3`、`bg-overlay` 由底色按比例混入文字色得到（浅色 0/3.5/6/8.5%，深色 6/10/14/20%），`bg-layer-1` 在非纯白浅色底上稍提亮；边框 `l1..l4` 同理按 7/12/17/25%（深色 8/14/20/28%）混色。
- 文字阶梯：主文字在 **底色、三层抬升表面、overlay、侧栏** 六种表面上都保证 ≥ 4.5:1；次级文字在底色/抬升表面/侧栏 ≥ 4.5:1；三级文字在同样表面 ≥ 3.5:1；说明文字 ≥ 2.8:1（`ensureContrastOn` 只在不足时向黑/白微调，不改变原色相）。
- 控件与状态对：`state-business-primary`（用于高亮筛选胶囊文字、当前标记、焦点环）在其 `state-business-tertiary` 浅底及抬升表面/底色上 ≥ 4.5:1；`state-warn-label` 在警告浅底、底色、抬升表面上 ≥ 4.5:1；主按钮/Toast 文字在强调色上 ≥ 4.5:1；Toast 动作文字 ≥ 4.5:1；hovercard/tooltip 白字 ≥ 4.5:1（深墨表面 `surfaceForWhite` 保证白字 ≥ 7:1）；文件预览文字与代码正文各 ≥ 4.5:1。
- 遮罩、滚动条、diff 底色、卡片、插画、菜单表面、气泡、onboarding 四段渐变、thinking 渐淡均由锚点混色/加透明度生成；按钮、开关、状态色直接取原主题。
- **Heroku Light 例外**：不走通用映射，使用 `src/heroku-light.overrides.json` 中手工精调的 185 个令牌（原 180 个中仅 `--dsw-alias-state-warn-label` 为让 11px 高对比徽标达到 4.5:1 由 `#c48405` 调深为 `#966504`，其余 179 个逐字节沿用；另新增 5 个 macOS 窗口态毛玻璃侧栏令牌：tint `rgba(228, 228, 245, 0.82)`、top wash `rgba(151, 149, 181, 0.16)` → 透明、bottom wash `rgba(169, 166, 206, 0.10)` → 透明）。
- **macOS 窗口态毛玻璃侧栏（非全屏）**：DSH 在 macOS 非全屏时把侧栏列做成透出桌面 vibrancy 的毛玻璃，背景由 `--dsw-specific-sidebar-tint` 与上下 wash 渐变叠加（全屏时才盖不透明的 `--dsw-specific-sidebar-fill`）。若只改 `sidebar-fill`，窗口态会透出壁纸导致颜色发灰/发黄。本插件给每款主题设置「主题色主导的半透明玻璃」：
  - `--dsw-specific-sidebar-tint` = 侧栏底色、浅色主题 82% 不透明 / 深色主题 90% 不透明（保留 10–18% 的原生模糊壁纸透光，但色相由主题主导，不再被壁纸染成米黄/橄榄色；深色主题取 90% 以免被浅色壁纸提亮）；
  - `--dsw-specific-sidebar-wash-top` = `mix(sidebar-fill, 主强调色, 55%)`，浅色主题 α 0.16 / 深色 0.14，向下渐隐到透明（`...-top-clear` 为同色 α 0）；
  - `--dsw-specific-sidebar-wash-bottom` = `mix(sidebar-fill, 次强调色, 55%)`，α 0.10，向上渐隐到透明（`...-bottom-clear` 为同色 α 0）。
  这样窗口态保留毛玻璃的柔和透光与主题强调色的上下光晕，文字仍落在接近 `sidebar-fill` 的底色上；全屏时仍然是纯色 `sidebar-fill`。
- 主题 `colorScheme` 取 `editor.background` 亮度判定，交给 DSH 的 `theme.register` 切换明/暗底层属性；令牌以内联 CSS 变量写到 `body`，不替换任何 DSH 组件或样式表。

## 重新构建

仓库已提交生成产物 `client.js` 与 `themes.source.json`，直接使用不需要构建。要改映射或升级 Rainglow 时：

```bash
cd dsh-theme-rainglow   # 本仓库根目录
# 1) （可选）从本机 VS Code 的 Rainglow 扩展重新提取源调色板 -> themes.source.json
node tools/extract-source.mjs ~/.vscode/extensions/daylerees.rainglow-1.5.2
# 2) 把 src/client.template.js + themes.source.json + src/heroku-light.overrides.json 合成 client.js
node tools/build-client.mjs
node --check client.js
node test/verify.mjs
```

- `tools/extract-source.mjs`：读取 `contributes.themes`（325 条），按 9 个 `tokenColors` 作用域取前景色，未登记的 `goldfish-contrast.json` 自动排除；输出紧凑数组格式（130 个键只存一次）。
- `tools/build-client.mjs`：校验 325 个主题与 185 个覆盖令牌后替换模板占位符生成 `client.js`。
- 安装后的目录是链接，改完 `client.js` 后在插件页对条目点一下启用（或重载页面）即可加载新版本。

## 验证

```bash
cd dsh-theme-rainglow   # 本仓库根目录
node test/verify.mjs
```

结果 **19/19 通过**：

```
PASS  package manifest and display resources — manifest, icon, preview and en/zh metadata ok
PASS  source corpus: 325 contributed Rainglow themes — matches installed extension 1.5.2
PASS  apply registers all themes and activates Heroku Light by default — 325 registered
PASS  first enable respects an explicit durable Appearance preference
PASS  picker applies themes, persists them, and ignores unknown ids
PASS  restart restores a saved Rainglow theme; saved built-in appearance is respected
PASS  host adoption during startup cannot overwrite the saved Rainglow theme — adoption reverted → plugin re-asserts; saved id intact
PASS  choosing a built-in appearance in Settings is remembered across reload
PASS  disposal restores the previous preference without losing the saved Rainglow choice
PASS  duplicate theme ids abort before any partial registration — zero leaked registrations
PASS  picker stays open after choosing; Esc closes and returns focus to the picker — option click keeps panel open; Escape closes and restores focus
PASS  stays passive while another theme pack owns the active theme — other pack passive; picker reclaims ownership
PASS  deferred adopt after a host ui-theme write (font change) does not surrender ownership — pending write → deferred adopt reset → re-assert; saved & family intact
PASS  dispose hands ownership to the other pack when the restored previous theme belongs to it — restored other-pack theme → family handed back to dsh-theme-synthwave
PASS  all 325 themes have a complete 185-token map with well-formed values — 60,125 values; 146 required DSH tokens covered
PASS  colorScheme matches the rendered background brightness — 109 light / 216 dark
PASS  Heroku Light keeps the hand-tuned override set (warn label darkened for 4.5:1)
PASS  readability floors: text and control pairs across all 325 themes — 10,400 pair checks pass; lowest: label-caption 2.46, hovercard-state-error 3.00
PASS  syntax palette follows each theme's tokenColors — six core scopes match source for all 325 themes
```

测试用沙箱加载真实 `client.js`，用假 `theme` / `configForms` / `slots` 服务模拟真实 `ThemeRuntime.adopt()` 的先后顺序（宿主 adopt 先于插件设置订阅者），跑通注册、切换、持久化、宿主回退恢复、宿主自写队列落定后的延迟 adopt 回声、内置外观点击、关闭恢复与归属交接、重复 id 预检、选择器点选后保持展开与 Esc 收起归还焦点、与其他主题包的归属协调等流程；并逐主题检查 185 个令牌与 17 组文字/控件对比度下限（共 10,400 次配对检查）。实机 UI 渲染（选择器外观、滚动、悬停、屏幕阅读器播报）因本机未授予屏幕录制权限未能截图核验，以安装后的实际窗口为准。

## 已知边界

- **选择持久化用 `localStorage`**：桌面版（`dsh-app://app/`）稳定跨重启；网页版按 origin 存储，若每次以不同端口启动本地 Web 会读不到旧选择：没有保存值时回退到默认 Heroku Light（若宿主里有显式内置外观偏好则尊重它）。
- **xterm 16 个 ANSI 色**不随主题变化（DSH 没有对应令牌）；终端背景/前景/光标/选区跟随 `bg-base` / `label-primary`。
- **语法高亮保持原主题颜色**：部分主题（如 Heroku Light 的函数名 `#b0add3`、部分深色主题的注释）在各自底色上对比度偏低，这是 Rainglow 原貌；只改 `src/client.template.js` 的 Shiki 段或 `heroku-light.overrides.json` 即可调整。
- **只覆盖 DSH 设计令牌**：组件里写死的非令牌颜色（少量插图细节、第三方品牌图形、文件类型图标）不受主题控制；产品图标未被替换。
- **源语料以扩展登记为准**：`themes/` 目录里未被 `package.json` 登记的 `goldfish-contrast.json` 不包含；`friction-light.json` 的 `type` 与底色不符，已按底色亮度判为浅色。
- **首次注册开销**：325 款主题在插件加载时一次性生成（Node 下约 120 ms；浏览器端另加 325 次 `register` 触发的主题快照发布），之后切换主题仅换内联变量，无额外计算。
- **主题选择器只在 设置 → 通用 提供入口**；没有增加全局快捷键或托盘菜单。
- 若同时启用另一个也注册 `rainglow-*` 主题 id 的插件，本插件会在启动时报出冲突 id 并保持未激活，不会半注册。

## 文件

| 文件 | 作用 |
|---|---|
| `package.json` | bundle 清单：`dsh.bundle.patch`、`dsh.client`（`platform: web`、`immediately`、`inject: ["@deepseek-ai/dsh-client-ui-theme"]`）、`engines.dsh` |
| `cordis.patch.yml` | 插入 Host 行 `rainglow-themes` → `dsh-theme-rainglow` |
| `index.js` | Host 侧空实现 |
| `client.js` | 生成产物：映射器、325 款主题、设置行组件、宿主 adopt 感知的持久化逻辑 |
| `src/client.template.js` | 可维护源码：颜色工具、`buildTokens`、UI 组件、CSS、插件生命周期 |
| `src/heroku-light.overrides.json` | Heroku Light 手工精调的 185 令牌（`{ "rainglow-heroku-light": { … } }`） |
| `themes.source.json` | 从 Rainglow 1.5.2 提取的紧凑语料（325 主题 × 130 色值 + 9 语法色） |
| `tools/extract-source.mjs`、`tools/build-client.mjs` | 语料提取与客户端打包脚本 |
| `test/verify.mjs` | 19 项离线校验 |
| `locale/en.json`、`locale/zh.json` | 插件标题、描述、详情文档指针 |
| `docs/DETAIL*.md`、`docs/preview.svg` | 详情页单图（16:9、无文字、无脚本） |
| `icon.svg` | 原创图标：带五色颜料点的调色盘 |
| `THIRD-PARTY-NOTICES.md`、`LICENSE` | Rainglow 的 MIT 许可与署名；本插件 MIT |

## 许可

本插件代码以 MIT 许可发布。全部主题配色源自 Dayle Rees 的 Rainglow（MIT，`daylerees.rainglow@1.5.2`），署名与许可全文见 [`THIRD-PARTY-NOTICES.md`](./THIRD-PARTY-NOTICES.md)。本插件为独立实现，与 Rainglow 或 Dayle Rees 无隶属或背书关系。
