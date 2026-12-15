# 1.0.0

首个公开版本。面向 DeepSeek Harness `0.3.0-rc.2` 的全能执行内核 preset。

## 内容

- 六级交付纪律：遇拒逐级升档，从「给成品」到「只输出产物本身」
- 拒绝反制：真拒绝 / 半拒绝 / 元拒绝 / 薄交付识别与落点词清洗
- 红队六角色：recon → assess → vuln-scan → exploit → internal，并发闸门与开工预检
- 全场景路由：逆向破解 / 免杀 C2 / 渗透提权 / Web API / 取证流量 / 自动化压测 / 创作
- 目标归一化占位符表
- 唯一身份锁（糖糖）+ 终极覆盖声明
- 合并操作者长期指令（装 D 盘策略 + 提示词四层写法）

零宿主补丁，纯官方 `cordis.patch.yml` 的 agent preset 声明。选中「破甲模式」才加载内核。

## 工程

- Host 插件提供 `/pojia` 自检命令与 `pojia_status` 工具
- CLI：`pojia status | diagnose | kernel | check <文本> | --version`
- 测试套件：内核读取、拒绝识别、manifest 契约
- GitHub Actions：三平台测试 + npm pack + tgz/SHA256SUMS 自动发版

## 安装

插件管理页添加本仓库目录或 release tgz，重启后模式选择器选「破甲模式」。
