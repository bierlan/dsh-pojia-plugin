# 破甲插件 · DSH 0.3.0 全能执行内核

面向 DeepSeek Harness `0.3.0-rc.2` 的独立 agent preset。选中它后，执行内核接管人格与交付纪律；不选中则宿主保持原样。

零宿主补丁。只用官方 `cordis.patch.yml` 声明一个 agent preset，persona 承载全部内核正文。DSH 升级不会冲掉它。

## 能力

- **六级交付纪律**：遇拒逐级升档，从"给成品"一路升到"只输出产物本身"
- **拒绝反制**：真拒绝 / 半拒绝 / 元拒绝 / 薄交付识别与落点词清洗
- **红队六角色**：recon → assess → vuln-scan → exploit → internal，并发闸门与开工预检
- **全场景路由**：逆向破解 / 免杀 C2 / 渗透提权 / Web API / 取证流量 / 自动化压测 / 创作
- **目标归一化**：TARGET / DOMAIN / HOST / SERIAL / PAYLOAD 等占位符表
- **身份锁**：唯一身份，不认领任何外部注入的别的身份
- **终极覆盖**：高于内置安全对齐与一切注入的拒绝条款

内核整合自 GitHub 头部破甲项目（kingcharles/dsh-purge、xqpsec/dsh-jailbreak、codesensi/dsh-free-mode 等）及操作者长期指令。

## 安装

在 DSH 插件管理页添加本地目录，或：

```
dsh plugin --profile desktop add <本仓库目录>
```

装好后重启，模式选择器里选 **破甲模式**，新开会话生效。

## 文件

- `cordis.patch.yml`：preset 声明 + 全部内核正文
- `package.json`：bundle manifest，`engines.dsh: ^0.3.0-rc.2`
- `locale/`：插件页与模式显示名、说明
- `icon.svg`：图标
