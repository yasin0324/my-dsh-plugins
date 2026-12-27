# my-dsh-plugins

我的 DeepSeek Harness（DSH）插件合集：每个插件一个顶层目录，随取随装，也可以整仓 `git pull` 后直接作为本地插件目录挂进 DSH。

## 插件列表

| 插件目录 | 名称 | 说明 |
|---|---|---|
| [`dsh-theme-heroku-light`](./dsh-theme-heroku-light) | **Heroku Light 主题** | 把 VS Code 扩展 Rainglow 的 Heroku Light 配色移植为 DSH 客户端主题：180 个主题令牌，覆盖界面、侧栏、代码高亮、终端底色、onboarding 与 thinking 渐变。启用即生效，支持 HMR 热更新，关闭时恢复原主题偏好。 |

## 安装

### 方式一：DSH 插件页（推荐）

1. `git clone https://github.com/yasin0324/my-dsh-plugins.git ~/Desktop/my-dsh-plugins`（或 `git pull` 更新已有目录）
2. 打开 DSH 的 **插件（Plugins）** 页面 → **添加插件 / Add plugin**
3. 目标填某个插件的目录绝对路径，例如：
   `/Users/guoguoguo/Desktop/my-dsh-plugins/dsh-theme-heroku-light`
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
└── dsh-theme-heroku-light/        # 插件 1：Heroku Light 主题
    ├── package.json               # bundle 清单：dsh.bundle.patch、dsh.client、engines.dsh
    ├── cordis.patch.yml           # 插入插件行
    ├── index.js                   # Host 侧（主题为空实现）
    ├── client.js                  # Client 侧：180 个主题令牌 + 注册/应用/恢复
    ├── locale/{en,zh}.json        # 插件管理器标题、描述、详情指针
    ├── docs/                      # DETAIL.md / DETAIL.zh.md / preview.svg（16:9 示意）
    ├── icon.svg                   # 36×36 原创图标
    ├── test/verify.mjs            # 离线校验（7/7）
    ├── README.md                  # 使用说明、调色板映射表、已知边界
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
cd ~/Desktop/my-dsh-plugins/dsh-theme-heroku-light
node --check client.js && node --check index.js
node test/verify.mjs
```

当前主题插件的离线校验结果：**7/7 通过**（清单与导出、180 令牌注册、启用/恢复语义、用户手动切换保留、重复挂载、135 alias + 14 specific + 11 Shiki 令牌覆盖率、图标/详情/双语元数据）。

## 许可

本仓库插件代码以 MIT 许可发布，见 [`LICENSE`](./LICENSE)。各插件内第三方素材的许可与署名见对应目录的 `THIRD-PARTY-NOTICES.md`（例如 Heroku Light 调色板源自 Dayle Rees 的 Rainglow，MIT）。
