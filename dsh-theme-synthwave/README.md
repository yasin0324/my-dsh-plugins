# dsh-theme-synthwave

把本机 VS Code 里的 **Synthwave 系主题**搬进 DeepSeek Harness（DSH）：4 款原版配色 + 2 款霓虹发光变体，共 **6 款暗色主题**。其中你设置历史里用得最多的 **Synthwave x Fluoromachine** 是默认主题；原版 **SynthWave '84** 也在其中。

![Synthwave 主题合集示意](docs/preview.svg)

## 主题一览

| 主题 id | 显示名称 | 来源（本机已装 VS Code 扩展） | 底色 | 说明 |
|---|---|---|---|---|
| `synthwave-fluoromachine` | Synthwave x Fluoromachine | `webrender.synthwave-x-fluoromachine@0.0.15` | `#200933` | 默认主题；霓虹粉 `#f92aad` 关键字、青 `#36f9f6` 函数、亮紫 `#b57bff` 字符串 |
| `synthwave-fluoromachine-glow` | Synthwave x Fluoromachine · Neon Glow | 同上（派生） | `#200933` | 霓虹发光变体：亮粉 `#fc199a` 主按钮配深墨字、青 `#36f9f6` 信息按钮、发光面板与发光标题 |
| `synthwave-synthwave84` | SynthWave '84 | `robbowen.synthwave-vscode@0.1.20` | `#262335` | 原版：金黄 `#fede5d` 关键字、橙 `#ff8b39` 字符串、粉 `#ff7edb` 变量、青 `#36f9f6` 函数 |
| `synthwave-synthwave84-glow` | SynthWave '84 · Neon Dreams | 同上（派生） | `#262335` | 霓虹发光变体：粉 `#ff7edb` 主按钮配深墨字、青 `#36f9f6` 信息按钮与链接 |
| `synthwave-blues` | SynthWave '84 Blues | `sabrsorensen.synthwave-blues@0.1.21` | `#002335` | 蓝色变体：深青底、蓝 `#7ed0ff` 变量、金黄/橙/粉语法色 |
| `synthwave-epic` | Synthwave x Fluoromachine & epic animations | `thecodemonkey.synthwave-x-fluoromachine-epic-animations@1.4.13` | `#262335` | Fluoromachine 语法配色 + SynthWave '84 的底色；**仅移植配色**，原扩展的 80 年代转场动画 CSS 未移植 |

所有主题均为 `colorScheme: 'dark'`，每款覆盖 185 个 DSH 主题令牌（含 5 个 macOS 窗口态侧栏令牌），发光变体另加 4 个霓虹阴影令牌，共 189 个。

## 安装

1. 打开 DSH 的 **插件（Plugins）** 页面，选择 **添加插件 / Add plugin**
2. 目标填 `github:yasin0324/dsh-theme-synthwave`（也可填本机克隆目录的绝对路径）
3. 确认插件列表里的 **Synthwave 主题合集** 已启用

命令行等价写法：`dsh plugin --profile <profile> add github:yasin0324/dsh-theme-synthwave`。

要求 `engines.dsh: ^0.4.0-rc.1`（当前运行版本 0.4.0-rc.1）。旧的主题卡 id 与其他插件不冲突；若检测到重复 id，会在注册任何主题前报错并保持未激活。

## 使用

打开 **设置 → 通用**，在「Rainglow 主题」下方找到 **Synthwave 主题** 一行：

- **6 张主题卡片常驻显示**（默认 2 列网格，≤520px 时 1 列），不需要先展开面板：每张卡片带一条主题预览条（底色 + 侧栏 + 关键字/函数/字符串/主色四段色条）、名称（最多两行换行，悬停 title 显示全名）、`原版` 或 `霓虹发光` 徽标；当前主题显示 `当前` 徽标并高亮描边。
- **点击任意卡片即时换肤**，卡片保持可见，可以一款款直接点着比较；右侧「当前：…」同步显示当前主题名。
- **内置外观**：跟随系统 / 浅色 / 深色 三个小按钮，可随时退回内置外观。
- 选择写入 `localStorage`（键 `dsh.synthwave.selected`，主题家族键 `dsh.theme.family`），启动时自动恢复。
- 首次使用且本机**从未记录过任何主题家族归属**时：若外观里显式保存过内置偏好就先尊重它并保持内置外观，否则应用默认 **Synthwave x Fluoromachine**。若已有别的主题包（如 Rainglow）持有归属，Synthwave 包加载时**保持被动、不抢当前主题**——点任意一张卡片才接管。

### 与 Rainglow 主题合集共存

`dsh-theme-rainglow` 与 `dsh-theme-synthwave` 可以同时启用，通过共享键 `dsh.theme.family` 协调归属：

| 操作 | 结果 |
|---|---|
| 两个包都启用，最近一次选择的是 Rainglow | `family = dsh-theme-rainglow`；宿主 `adopt()` 回退时只有 Rainglow 包把主题拉回；Synthwave 包保持被动、不抢主题 |
| 在 Synthwave 卡片上点一款主题 | `family = dsh-theme-synthwave`，立即换肤；之后宿主回退只由 Synthwave 包拉回，Rainglow 包被动 |
| 再在 Rainglow 选择器里点一款主题 | 归属切回 Rainglow，立即换肤；之后宿主回退由 Rainglow 包拉回 |
| 已有 Rainglow 持有归属时安装 / 首次启用 Synthwave 包 | **保持被动**，不改当前主题、不写入 Synthwave 选择；点任意一张 Synthwave 卡片才接管归属并换肤（Rainglow 之前保存的选择仍保留，随时切回） |
| 没有任何主题包持有归属、也没有显式内置偏好时首次安装 | 应用默认 `synthwave-fluoromachine` 并接管归属 |
| 在任一包里点 跟随系统 / 浅色 / 深色 或在外观里点内置外观 | `family = builtin`，两个包都退场；重载后仍保持内置外观 |
| 热更新（HMR）某个主题包 | 旧实例卸载时释放归属并写一个 2 秒内的恢复时间戳；同包新实例在窗口内重新应用即认领回保存的主题并清除时间戳。不会因为热更新把归属永久让给另一个包；超过窗口后按普通加载处理（被动） |
| 关闭当前生效的 Synthwave 插件 | 注销 6 款主题、移除发光层并恢复启用前的偏好（启用前若为 Rainglow 主题则恢复它并把归属交还 `dsh-theme-rainglow`，否则归属置为 `builtin`）；同时写恢复时间戳。之后重新启用若在 2 秒窗口内直接按保存值恢复，超时则保持被动、点卡片再接管 |

> 归属协议同样已加入 `dsh-theme-rainglow`（其 `test/verify.mjs` 同步扩充到 17 项）。

### 宿主 `adopt()` 竞态

DSH 的 `ui-theme` 设置异步加载，且每次宿主设置快照刷新（改字号、改字体、重连等）都会让 `ThemeRuntime.adopt()` 把第三方主题重置为宿主里的内置值。Synthwave 包与 Rainglow 包一样：

- 启动时等宿主设置 `ready` 再按保存值应用；后续每次宿主快照到达，**只有当前归属者**会在同一次同步流程中把保存的主题放回；延迟微任务检查确保不会把这种回退误存成用户选择，真实的 外观 内置选择则会被记住。
- **宿主自己排队的写入（字号、字体）**：ThemeRuntime 先把表单快照推给订阅者（此时它因 `pendingWrites > 0` 跳过 adopt），写入落定后在写队列的 `finally` 里再执行 `adopt()`——把偏好重置为内置值并发出 `theme/change`，但不会再有新的表单通知。插件在收到前一个快照且自己仍是归属者时记下「回声待定」标记；监听器看到内置值且带该标记时，立即把归属主题重新 `setTheme` 回来并恢复发光层，而不是把内置回退写进保存值。

## 霓虹发光变体（Neon Glow / Neon Dreams）

原版 SynthWave '84 的「Neon Dreams」是扩展通过 Custom CSS 注入整页发光，Fluoromachine 的发光 CSS 同理，DSH 里无法照搬。本插件提供**受控的 DSH 原生实现**，只在你选中发光变体时生效：

1. **令牌层**（存在主题自身 189 个令牌里）：
   - 主按钮 / 品牌 / Toast 底色改为亮霓虹（Fluoromachine：`#fc199a`；SynthWave '84：`#ff7edb`），文字改用深墨色（`#12061f` / `#160a24`）保证 ≥ 4.5:1；悬停为更亮的同色系（`#ff5ccf` / `#ffa8e8`）。
   - 信息按钮 / 发送按钮改为亮青（`#36f9f6`）+ 深墨图标；链接、选中描边、当前标记改为亮青 / 亮粉。
   - `--dsw-shadow-lv1/lv1-blur/lv2/lv3` 换成粉色 + 青色双层霓虹光晕（作用于 Toast、HoverCard、审批面板）。
2. **样式层**（插件自有 `<style>`，仅当 `body[data-dsh-synthwave-glow="fluoromachine|synthwave84"]` 存在时命中）：
   - 只在 `body` 上把默认 `--dsw-elevation-stroke-color` 设为霓虹色；派生 `--dsw-elevation-stroke/panel/prominent/soft` 仍由 `var(--dsw-elevation-stroke-color)` 组成，因此组件自己在元素上重绑的描边色（菜单材质、输入框触发态的 `transparent` 虚线样式等）照常生效，不被发光层覆盖。
   - 给助手消息节点里的 `h1/h2/h3` 与链接加柔和 `text-shadow` 发光；选择器使用 DSH 0.4.0-rc.1 实际渲染到 `data-chat-flow-kind` 的节点 kind `assistant-step`（`assistant` 只是内部 finalNode 判别值，不是 DOM 属性值）。
   - 切回原版主题、内置外观、关闭插件或进入非发光主题时，属性被移除 / 清理，发光层立即失效。

这是对「受控霓虹发光」的原创诠释，不是原扩展 CSS 的逐字移植。

## 映射与取舍

不是套用 Rainglow 的通用映射，而是逐主题精调锚点后由 `tools/token-builder.mjs` 生成完整 185 令牌：

| 来源字段（VS Code 主题） | 映射到 DSH |
|---|---|
| `editor.background` | `--dsw-alias-bg-base`；抬升表面/边框/卡片/代码块由它和前景混色得到 |
| `sideBar.background` | `--dsw-specific-sidebar-fill`；选中导航项用主题紫/粉色混合 |
| `extensionButton.prominentBackground` 同色系但**选可读的深色**（Fluoromachine `#8a2dc0`、SynthWave '84 `#614d85`、Blues `#004d85`） | `--dsw-alias-brand-primary` / `button-primary-fill` / `button-contrast-fill` / Toast 底色（白字对比度 6.5–8.7:1；原扩展给 84 设的 `#f97e72`、给 Blues 设的 `#4ce9d9` 配白字对比不足，因此只把它们用作霓虹强调/状态色） |
| 主题霓虹色（Fluoromachine `#fc199a`、84 `#ff7edb`、Blues `#4ce9d9`） | `state-business-primary`（选中、焦点环、当前标记）、`border-selected`、交互底色与渐变（全部经 `ensureContrastOn` ≥ 4.5:1） |
| `gitDecoration` / `editorGutter` / 主题霓虹调色板 | 成功（青/绿）、错误（红/粉）、警告（黄）、完成（紫）、链接 |
| `tokenColors` 的 comment / string / number / constant / keyword / function / variable / tag / link 作用域 | 11 个 `--shiki-*` 令牌，以及 JSON 树、引用卡片颜色 |

- **macOS 窗口态毛玻璃侧栏**：6 款主题都是深色，`--dsw-specific-sidebar-tint` = 侧栏底色 90% 不透明（保留 10% 原生 vibrancy 模糊透光，深紫/深青侧栏不会被浅色或米色壁纸提亮、染色）；`--dsw-specific-sidebar-wash-top` = `mix(sidebar-fill, 主强调色, 55%)` α 0.14 渐隐到透明，`--dsw-specific-sidebar-wash-bottom` = `mix(sidebar-fill, 霓虹强调色, 55%)` α 0.10 渐隐到透明。窗口态因此有一层与主题同色系的霓虹毛玻璃感，全屏时仍是纯色 `sidebar-fill`。

**对原主题颜色的小幅可读性调整**（均记录在案）：

- Fluoromachine 与其 epic 变体：原主题在 `#200933` 深紫底上用 `#8a2dc0` 画字符串/常量/数字（对比度仅 ~2.3–2.8），用 `#495495` 画注释（~2.6）。本插件保留其色相并提亮：字符串 `#b57bff`、数字/常量 `#c084fc`、注释 `#7c86d6`；关键字 `#f92aad`、函数 `#36f9f6`、变量/参数 `#61e2ff`、标签 `#ffcc00` 保持原值。
- SynthWave '84 与 Blues：语法色保持原主题值（注释 `#848bbd`、字符串 `#ff8b39`、数字 `#f97e72`、关键字 `#fede5d`、函数 `#36f9f6`、标签 `#72f1b8`）；Blues 的变量/参数用 `#7ed0ff`。
- 主题中的 8 位十六进制半透明色（如 `#2a213980`）不当纯色使用，统一合成/混色；所有关键文字与控件配对都在测试中检查对比度下限（19 组、204 次配对）。

## 重新构建

仓库已提交生成产物 `client.js` 与提取的 `themes.source.json`，使用不需要构建。要改配色或升级主题：

```bash
cd dsh-theme-synthwave   # 本仓库根目录
# 1) 从本机已安装的四个 VS Code 扩展重新提取（JSONC 注释/尾随逗号自动处理）
node tools/extract-source.mjs
# 2) 编辑 src/palettes.mjs 后合成 client.js（约 74 KiB）
node tools/build-client.mjs
node --check client.js
node test/verify.mjs
```

- `themes.source.json`：4 个主题的原始 `colors` 与 `tokenColors` 摘要（含 Fluoromachine 内部 `name: "SynthWave 84"` 这一事实）。
- `src/palettes.mjs`：4 套基础调色板锚点 + 2 个发光变体参数（主色、墨色、发光色）。
- `tools/token-builder.mjs`：颜色工具、`makeTokens()`（185 令牌）与 `applyGlow()`（加 4 个阴影令牌并覆盖强调/墨色，共 189 个）。

## 验证

```bash
cd dsh-theme-synthwave   # 本仓库根目录
node test/verify.mjs
```

当前结果 **15/15 通过**：

```
PASS  package manifest and display resources
PASS  source corpus: four installed Synthwave themes
PASS  apply registers six themes, activates Fluoromachine by default and adds the settings row
PASS  card grid renders all six themes and applies them instantly; glow attribute follows selection
PASS  fresh install stays passive while another pack owns the family; picking a card claims ownership
PASS  deferred adopt after a host ui-theme write (font change) does not surrender ownership
PASS  host adoption re-asserts the owned Synthwave theme and its glow layer
PASS  restart restores the saved Synthwave theme; explicit durable Appearance preferences are respected
PASS  choosing a built-in appearance in Settings is remembered across reloads
PASS  disposal restores the previous preference, removes the glow attribute and keeps the saved choice
PASS  duplicate theme ids abort before any partial registration
PASS  token maps: 185 tokens per classic theme, 189 for glow variants, all well-formed — 6 themes, 1118 token values, 146 required DSH tokens covered
PASS  curated anchors match the four source palettes and the two glow interpretations
PASS  readability floors: text and control pairs across all six themes — 204 pair checks pass; lowest: label-on-color 3.46, toast-action 4.65
PASS  coexistence with dsh-theme-rainglow: most recent pick owns the theme, adoption re-asserts only the owner — raiglow owns → Synthwave passive → card click claims → raiglow pick reclaims → glow → built-in
```

另：`dsh-theme-rainglow` 的测试（19/19）也已包含归属协调、延迟 `adopt()` 回声与卸载交接用例。

实机 UI 渲染（卡片网格换行、发光观感、助手标题 text-shadow 是否命中）因本机屏幕录制权限未开启，未用截图核验；DOM 选择器已对照 DSH 0.4.0-rc.1 源码（`register-node-renderers.ts` 注册键 `assistant-step`，`ChatNodeSeat.tsx` 写入 `data-chat-flow-kind`，`AssistantNodeView → AssistantMarkdown` 渲染标题与链接）。请在 **设置 → 通用 → Synthwave 主题** 实际点几款看看；若某处发光缺失，把现象告诉我再调。

## 已知边界

- **仅移植配色**：epic animations 的转场 CSS、Fluoromachine 的发光 CSS、SynthWave '84 的 `synthwave84.css` 均未复制；发光变体是上面描述的 DSH 原生受控实现。
- **不覆盖非令牌颜色**：DSH 组件里写死的颜色（部分插图、第三方品牌图形、文件类型图标）和 xterm 16 个 ANSI 色不受主题影响；终端背景/前景/光标跟随 `bg-base` / `label-primary`。
- **`localStorage` 持久化**：桌面版稳定；网页版按 origin 存储，换端口启动会读不到旧选择（回退规则见上）。
- **选择器只在 设置 → 通用**，没有快捷键或托盘入口。
- **多个主题包并存**：归属由 `dsh.theme.family` 决定；若同时启用其他第三方主题插件（非 Rainglow / Synthwave），它们不参与该协议，行为取决于加载顺序。
- **助手标题发光依赖** `data-chat-flow-kind="assistant-step"`（DSH 0.4.0-rc.1 `ChatNodeSeat` 写入的真实节点 kind）；未来版本若改名，仅标题/链接的文本发光失效，面板与浮层的霓虹发光不受影响。

## 文件

| 文件 | 作用 |
|---|---|
| `package.json` | bundle 清单：`dsh.bundle.patch`、`dsh.client`（`platform: web`、`immediately`、`inject: ["@deepseek-ai/dsh-client-ui-theme"]`）、`engines.dsh` |
| `cordis.patch.yml` | 插入 Host 行 `synthwave-themes` → `dsh-theme-synthwave` |
| `index.js` | Host 侧空实现 |
| `client.js` | 生成产物：6 款主题令牌、设置行六卡片组件、发光层 CSS、归属协调与持久化 |
| `src/client.template.js` | 可维护源码：组件、CSS、glow 属性同步、生命周期 |
| `src/palettes.mjs` | 4 套基础调色板 + 2 个发光变体参数 |
| `tools/extract-source.mjs` | 从本机 VS Code 扩展提取源主题（容错 JSONC）→ `themes.source.json` |
| `tools/token-builder.mjs` | 令牌构建器（`makeTokens` / `applyGlow`）与对比度工具 |
| `tools/build-client.mjs` | 合成 `client.js` 并打印各主题关键对比度 |
| `themes.source.json` | 提取的源主题记录（含完整 colors/tokenColors） |
| `test/verify.mjs` | 15 项离线校验（含与 Rainglow 的共存集成测试） |
| `locale/en.json`、`locale/zh.json` | 插件标题、描述、详情文档指针 |
| `docs/DETAIL*.md`、`docs/preview.svg` | 详情页单图（16:9、无文字、无脚本） |
| `icon.svg` | 原创图标：霓虹渐变落日（横向切割）+ 青色透视网格 |
| `THIRD-PARTY-NOTICES.md`、`LICENSE` | 四位作者/上游的署名与 MIT 许可；本插件 MIT |

## 许可

本插件代码以 MIT 许可发布。配色源自 Robb Owen（SynthWave '84，MIT）、Sam Sorensen（SynthWave '84 Blues，MIT）、TheCodemonkey（epic animations，MIT）与 Jeremy Laskar / webrender（Synthwave x Fluoromachine，其 readme 标明为 SynthWave '84 与 fullerenedream 的 Fluoromachine 的融合分支；安装包未附带独立许可文件）。完整署名与许可见 [`THIRD-PARTY-NOTICES.md`](./THIRD-PARTY-NOTICES.md)。本插件为独立实现，与上述作者无隶属或背书关系。
