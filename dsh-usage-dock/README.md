# dsh-usage-dock

DSH 的右下角用量与余额面板。默认展开，展示账户余额、今日和累计的消费、调用次数与 Token；窗口空间不足时自动收起为圆形按钮。

详细说明见 [docs/DETAIL.md](docs/DETAIL.md)。

## 安装

在 DSH 的 **插件（Plugins）** 页面选择 **添加插件 / Add plugin**，填入 `github:yasin0324/dsh-usage-dock`（也可填本机克隆目录的绝对路径）并启用。插件要求 `engines.dsh: ^0.4.0-rc.1`。

命令行等价写法：`dsh plugin --profile <profile> add github:yasin0324/dsh-usage-dock`。
