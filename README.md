# my-dsh-plugins

我的 DeepSeek Harness（DSH）插件合集：每个插件一个顶层目录，随取随装，也可以整仓 `git pull` 后直接作为本地插件目录挂进 DSH。

## 插件列表

| 插件目录 | 名称 | 说明 |
|---|---|---|
| [`dsh-t3-sidebar`](./dsh-t3-sidebar) | **T3 风格侧边栏** | 把会话浏览区改成“工作收件箱”：置顶、活跃、运行中、稍后提醒、已收尾、已归档分层展示，带工作区筛选、标题与消息搜索、定时贪睡、撤销和本地持久化。保留 DSH 原生外框与设置；关闭插件即恢复原生侧边栏。 |
| [`dsh-theme-rainglow`](./dsh-theme-rainglow) | **Rainglow 主题合集** | 把 VS Code 扩展 Rainglow 1.5.2 的**全部 325 款主题**（109 浅色 / 109 深色 / 107 高对比）移植为 DSH 客户端主题。每款 180 个令牌，覆盖界面、侧栏、代码高亮、终端底色、onboarding 与 thinking 渐变；设置 → 通用 提供可搜索/筛选的主题选择器，点选即时换肤且面板保持展开，方便连续试色对比；选择持久化并跨重启恢复，默认应用手工精调的 Heroku Light。 |

> 早期单独发布的 `dsh-theme-heroku-light` 已并入 `dsh-theme-rainglow`（其 180 个精调令牌作为 Heroku Light 的覆盖集原样保留），不再单独提供，避免主题 id 冲突。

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
    │   └── heroku-light.overrides.json  # Heroku Light 手工精调的 180 个令牌
    ├── tools/
    │   ├── extract-source.mjs     # 从已安装的 VS Code 扩展提取 themes.source.json
    │   └── build-client.mjs       # 合成 client.js
    ├── locale/{en,zh}.json        # 插件管理器标题、描述、详情指针
    ├── docs/                      # DETAIL.md / DETAIL.zh.md / preview.svg（16:9 示意）
    ├── icon.svg                   # 36×36 原创图标（五色颜料点调色盘）
    ├── test/verify.mjs            # 离线校验（16/16）
    ├── README.md                  # 使用说明、映射原理、重建方法、已知边界
    ├── THIRD-PARTY-NOTICES.md     # Rainglow 的 MIT 许可与署名
    └── LICENSE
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

当前主题插件的离线校验结果：**16/16 通过**——清单与显示资源、325 款主题语料与扩展一致性、注册与默认 Heroku Light、尊重宿主显式内置外观偏好、选择器应用与持久化、重启恢复、启动时宿主 `adopt()` 竞态下不覆盖保存的 Rainglow 选择、外观里手动切内置外观被记住、关闭插件恢复原偏好且不丢保存选择、重复主题 id 预检零泄漏、选择器点选后保持展开且 Esc 收起并归还焦点、325×180 令牌完整与格式、明暗与底色亮度一致、Heroku Light 精调覆盖、17 组文字/控件对比度下限（10,400 次配对）、语法色与源 `tokenColors` 一致。

## 许可

本仓库插件代码以 MIT 许可发布，见 [`LICENSE`](./LICENSE)。各插件内第三方素材的许可与署名见对应目录的 `THIRD-PARTY-NOTICES.md`（Rainglow 主题配色源自 Dayle Rees 的 Rainglow，MIT）。
