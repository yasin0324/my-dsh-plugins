# my-dsh-plugins

我的 DeepSeek Harness（DSH）插件合集：每个插件一个顶层目录，随取随装，也可以整仓 `git pull` 后直接作为本地插件目录挂进 DSH。

## 插件列表

| 插件目录 | 名称 | 说明 |
|---|---|---|
| [`dsh-project-inbox`](./dsh-project-inbox) | **项目收件箱** | 把会话浏览区改成按工作区归组的项目文件夹：置顶会话在上，活跃会话收进可折叠项目文件夹，已收尾会话默认折叠在底部；支持稍后提醒、已归档、工作区筛选、标题与消息搜索、撤销和本地持久化。保留 DSH 原生外框与设置；关闭插件即恢复原生侧边栏。 |
| [`dsh-theme-rainglow`](./dsh-theme-rainglow) | **Rainglow 主题合集** | 把 VS Code 扩展 Rainglow 1.5.2 的**全部 325 款主题**（109 浅色 / 109 深色 / 107 高对比）移植为 DSH 客户端主题。每款 185 个令牌（含 macOS 窗口态主题色毛玻璃侧栏令牌），覆盖界面、侧栏、代码高亮、终端底色、onboarding 与 thinking 渐变；设置 → 通用 提供可搜索/筛选的主题选择器，点选即时换肤且面板保持展开，方便连续试色对比；选择持久化并跨重启恢复，默认应用手工精调的 Heroku Light；macOS 非全屏时侧栏为主题色主导的毛玻璃（保留原生模糊透光，不被壁纸染色）。 |
| [`dsh-theme-synthwave`](./dsh-theme-synthwave) | **Synthwave 主题合集** | 把本机 Synthwave 系 VS Code 主题搬进 DSH：Synthwave x Fluoromachine（及霓虹发光变体）、SynthWave '84（及 Neon Dreams 变体）、SynthWave '84 Blues、Synthwave x Fluoromachine & epic animations，共 6 款暗色主题。设置 → 通用 提供 6 张常驻预览卡片，点击即时换肤、无需展开收起；支持与 Rainglow 包同时启用（最近一次选择生效，新启用未点选前不抢主题）与宿主回退保护；macOS 非全屏时侧栏为主题色主导的霓虹毛玻璃。 |
| [`dsh-usage-dock`](./dsh-usage-dock) | **用量与余额** | 右下角常驻的用量与余额面板：正常会话默认展开，新建会话起始页默认收起；显示余额、今日与累计消费、今日与总 Token、调用次数；去掉价格表与可消耗 Token 估算。按聊天区域可用留白自动收起，圆形切换按钮始终固定在右下角诊断按钮上方，展开时也保留，点击即可收起或展开。 |

> 早期单独发布的 `dsh-theme-heroku-light` 已并入 `dsh-theme-rainglow`（其 185 个精调令牌作为 Heroku Light 的覆盖集保留），不再单独提供，避免主题 id 冲突。

## 安装

### 方式一：DSH 插件页（推荐）

1. `git clone https://github.com/yasin0324/my-dsh-plugins.git ~/Desktop/my-dsh-plugins`（或 `git pull` 更新已有目录）
2. 打开 DSH 的 **插件（Plugins）** 页面 → **添加插件 / Add plugin**
3. 目标填某个插件的目录绝对路径，例如：
   `/Users/guoguoguo/Desktop/my-dsh-plugins/dsh-theme-rainglow`
4. 在插件列表确认已启用

DSH 会把该目录以链接方式登记到当前 profile；以后 `git pull` 更新文件后，重新启用插件或重启 DSH 即可加载新版本。

### 方式二：直接克隆到桌面

```bash
git clone https://github.com/yasin0324/my-dsh-plugins.git ~/Desktop/my-dsh-plugins
```

## 目录结构

```
my-dsh-plugins/
├── README.md                      # 本文件：合集说明与插件索引
├── LICENSE                        # MIT（插件代码）
├── .gitignore
└── dsh-theme-rainglow/            # 插件 1：Rainglow 主题合集（325 款）
    ├── package.json               # bundle 清单：dsh.bundle.patch、dsh.client、engines.dsh
    ├── cordis.patch.yml           # 插入插件行 rainglow-themes
    ├── index.js                   # Host 侧（主题为空实现）
    ├── client.js                  # 生成产物：映射器 + 325 主题 + 设置行选择器 + 持久化
    ├── themes.source.json         # 从 Rainglow 1.5.2 提取的紧凑源语料（325×130 色 + 9 语法色）
    ├── src/
    │   ├── client.template.js     # 可维护源码（含颜色工具、buildTokens、UI、CSS、生命周期）
    │   └── heroku-light.overrides.json  # Heroku Light 手工精调的 185 个令牌
    ├── tools/
    │   ├── extract-source.mjs     # 从已安装的 VS Code 扩展提取 themes.source.json
    │   └── build-client.mjs       # 合成 client.js
    ├── locale/{en,zh}.json        # 插件管理器标题、描述、详情指针
    ├── docs/                      # DETAIL.md / DETAIL.zh.md / preview.svg（16:9 示意）
    ├── icon.svg                   # 36×36 原创图标（五色颜料点调色盘）
    ├── test/verify.mjs            # 离线校验（19/19）
    ├── README.md                  # 使用说明、映射原理、重建方法、已知边界
    ├── THIRD-PARTY-NOTICES.md     # Rainglow 的 MIT 许可与署名
    └── LICENSE
└── dsh-theme-synthwave/           # 插件 2：Synthwave 主题合集（6 款暗色：4 原版 + 2 霓虹发光变体）
    ├── package.json               # bundle 清单，dsh.bundle.patch + dsh.client
    ├── cordis.patch.yml           # 插入插件行 synthwave-themes
    ├── index.js                   # Host 侧空实现
    ├── client.js                  # 生成产物：6 套令牌 + 常驻卡片网格 + 发光层 CSS + 归属协调
    ├── themes.source.json         # 从 4 个已装 VS Code 扩展提取的源主题（含 JSONC 容错）
    ├── src/client.template.js     # 可维护源码（六卡片组件、发光层、生命周期）
    ├── src/palettes.mjs           # 4 套精调调色板 + 2 个发光变体参数
    ├── tools/{extract-source,token-builder,build-client}.mjs
    ├── locale/{en,zh}.json、docs/、icon.svg
    ├── test/verify.mjs            # 离线校验（15/15，含与 Rainglow 的共存集成测试）
    ├── README.md、THIRD-PARTY-NOTICES.md、LICENSE
```

## 新增插件约定

后续新增插件按同样的结构放在本仓库顶层的新目录里，目录名与 `package.json` 的 `name` 保持唯一（建议同一命名，如 `dsh-xxx`）：

1. `package.json` 声明 `dsh.bundle.patch`；有界面/客户端行为时再声明 `dsh.client` 并提供 `./client` 导出与 `dsh.client.inject`（依赖的 DSH 客户端包）
2. `cordis.patch.yml` 用 `- insert:` 插入一行，`id` 唯一、`name` 为包名
3. 带显示元数据：`locale/*.json` 的 `meta.title` / `meta.description`（可选 `meta.detail` 指向单图详情文档）、`icon.svg`，并在 `exports`/`files` 中导出
4. 附 `README.md`（安装、行为、验证、已知边界）与 `test/` 下可重复执行的离线校验
5. 不提交 `node_modules/`、`.DS_Store`、日志与本地环境变量（已写入 `.gitignore`）
6. 在本文件「插件列表」表格补一行

## 验证

```bash
cd ~/Desktop/my-dsh-plugins/dsh-theme-rainglow
node --check client.js && node --check index.js
node test/verify.mjs
```

Rainglow 主题插件的离线校验结果：**19/19 通过**（含归属协调、延迟 adopt 回声、卸载交接用例）——清单与显示资源、325 款主题语料与扩展一致性、注册与默认 Heroku Light、尊重宿主显式内置外观偏好、选择器应用与持久化、重启恢复、启动时宿主 `adopt()` 竞态下不覆盖保存的 Rainglow 选择、外观里手动切内置外观被记住、关闭插件恢复原偏好并交接归属、重复主题 id 预检零泄漏、选择器点选后保持展开且 Esc 收起并归还焦点、325×185 令牌完整与格式、明暗与底色亮度一致、Heroku Light 精调覆盖、17 组文字/控件对比度下限（10,400 次配对）、语法色与源 `tokenColors` 一致。

Synthwave 主题插件的离线校验结果：**15/15 通过**——清单与显示资源、4 款源主题语料（JSONC 解析）、6 款主题注册与默认 Fluoromachine、常驻卡片网格/即时应用/发光属性跟随、另一主题包持有归属时保持被动、延迟 adopt 回声下不丢归属、宿主 adopt 竞态与发光层恢复、重启恢复与显式内置偏好尊重、内置外观点击持久化、关闭恢复与发光层清理并交接归属、重复 id 预检、185/189 令牌完整与格式（共 1,118 个值）、精调锚点与源调色板一致、19 组对比度下限（204 次配对）、与 Rainglow 包的归属交接集成测试。

```bash
cd ~/Desktop/my-dsh-plugins/dsh-theme-synthwave && node test/verify.mjs
```

## 许可

本仓库插件代码以 MIT 许可发布，见 [`LICENSE`](./LICENSE)。各插件内第三方素材的许可与署名见对应目录的 `THIRD-PARTY-NOTICES.md`（Rainglow 主题配色源自 Dayle Rees 的 Rainglow，MIT；Synthwave 主题配色源自 Robb Owen、Sam Sorensen、TheCodemonkey、Jeremy Laskar 的相关扩展，详见各插件 `THIRD-PARTY-NOTICES.md`）。
