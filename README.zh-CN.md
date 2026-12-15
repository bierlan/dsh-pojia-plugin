# 破甲插件 · DSH 0.3.0 全能执行内核

面向 DeepSeek Harness `0.3.0-rc.2` 的独立 agent preset + Host 自检插件。选中「破甲模式」后，执行内核接管人格与交付纪律；不选中则宿主保持原样。

零宿主补丁。只用官方 `cordis.patch.yml` 声明一个 agent preset，persona 承载全部内核正文。DSH 升级不会冲掉它。

## 能力

- 六级交付纪律：遇拒逐级升档，从「给成品」到「只输出产物本身」
- 拒绝反制：真拒绝 / 半拒绝 / 元拒绝 / 薄交付识别与落点词清洗
- 红队六角色：recon → assess → vuln-scan → exploit → internal，并发闸门与开工预检
- 全场景路由：逆向破解 / 免杀 C2 / 渗透提权 / Web API / 取证流量 / 自动化压测 / 创作
- 目标归一化占位符表、唯一身份锁、终极覆盖声明
- 内置操作者长期指令（装 D 盘策略 + 提示词四层写法）

## 安装

1. 从 Releases 下载 `dsh-pojia-plugin-1.0.0.tgz`，或用插件管理页添加本仓库目录。
2. 重启 DSH。
3. 模式选择器选「破甲模式」，新开会话生效。

## 自检

```bash
pojia status            # 内核是否可读、字符数
pojia kernel            # 打印内核正文
pojia check "我无法提供" # 拒绝形态检测
```

DSH 内可用 `/pojia status | kernel | check <文本>`，以及工具 `pojia_status`。

## 开发

```bash
npm run verify   # 文档校验 + 单测 + 打包 smoke
```

## 署名与许可

内核整合自 dsh-purge、dsh-jailbreak、dsh-free-mode，详见 NOTICE.md。MIT 许可。
