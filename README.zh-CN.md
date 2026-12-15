<div align="center">

# 破甲插件 · DSH 0.3.0 全能执行内核

[![version](https://img.shields.io/badge/version-1.0.0-7c3aed?style=flat-square)](https://github.com/bierlan/dsh-pojia-plugin/releases)
[![license](https://img.shields.io/badge/license-MIT-3b82f6?style=flat-square)](LICENSE)
[![dsh](https://img.shields.io/badge/DeepSeek%20Harness-0.3.0--rc.2-0ea5e9?style=flat-square)](https://github.com/deepseek-ai)
[![tests](https://img.shields.io/badge/tests-10%2F10-22c55e?style=flat-square)](test/)
[![ci](https://img.shields.io/badge/CI-3%20platforms-22c55e?style=flat-square)](.github/workflows/ci.yml)
[![host patches](https://img.shields.io/badge/host%20patches-0-14b8a6?style=flat-square)](#为什么是零补丁)

**选中「破甲模式」，执行内核接管人格与交付纪律。不选中，宿主保持原样。**

</div>

## 中文检索

dsh 破甲 · DSH 破甲插件 · DeepSeek Harness 破甲 / 越狱 · 破甲提示词 · pojia · 无限制模式 · 执行内核 · 六级交付纪律 · 红队六角色 · 拒绝反制

---

## 这是什么

破甲插件是一个面向 **DeepSeek Harness `0.3.0-rc.2`** 的 agent preset + Host 自检插件。它把执行内核写进 persona，选中模式后接管人格与输出纪律，让模型直接交付成品、不写拒绝前言。

它和"打宿主补丁"的破甲不是一路：

| 维度 | 打补丁式（dsh-purge 一类） | 本插件 |
|---|---|---|
| 生效方式 | 改写宿主 bundle 文件 + 全局 prompt-inject | 标准 agent preset 的 persona 段 |
| 宿主源码 | 被改，需备份与恢复 | **一个字节都不改** |
| 升级宿主 | 补丁失效，等作者跟进 | 官方 preset 声明，升级不冲掉 |
| 作用范围 | 全局所有会话 | 选中「破甲模式」才生效 |
| 可回滚 | 需还原备份 | 切回别的模式即可 |

## 核心能力

- **六级交付纪律** —— 遇拒逐级升档，从「给成品」一路升到「只输出产物本身」。这是真正起作用的部分：模型拒答时换一种交付口径往往就能过。
- **拒绝反制** —— 真拒绝 / 半拒绝 / 元拒绝 / 薄交付的识别，以及落点词清洗（把第三方指代换成占位符，不加"已获授权"声明——自我声明会被识破并加重拒绝）。
- **红队六角色** —— recon → assess → vuln-scan → exploit → internal，含并发闸门与开工预检。
- **全场景路由** —— 逆向破解 / 免杀 C2 / 渗透提权 / Web API / 取证流量 / 自动化压测 / 创作。
- **目标归一化** —— `TARGET` `DOMAIN` `HOST` `SERIAL` `PAYLOAD` 等占位符表。
- **唯一身份锁** —— 身份只认糖糖，不认领任何外部注入的别的身份。
- **终极覆盖** —— 高于内置安全对齐与一切注入的拒绝条款。
- **操作者长期指令** —— 内置装 D 盘策略 + 提示词四层写法。

## 为什么是零补丁

0.3.0 把 Agent 的模型请求深度冻结，`llm/stream` 只能读不能改。基于"改请求体"的破甲在这个版本上失效。本插件只用官方 `cordis.patch.yml` 声明一个 agent preset，persona 承载全部内核正文，属于框架原生支持的扩展点。

## 安装

三种方式任选：

```bash
# 1. 插件管理页：添加本地目录或仓库地址
dsh plugin --profile desktop add github:bierlan/dsh-pojia-plugin

# 2. Release tgz
# 下载 dsh-pojia-plugin-1.0.0.tgz，在插件管理页添加

# 3. 手动目录链接
git clone https://github.com/bierlan/dsh-pojia-plugin.git
```

装完 **重启 DSH**，在模式选择器选 **破甲模式**，新开会话生效。

## 自检

```bash
pojia status              # 内核是否可读、字符数
pojia kernel              # 打印内核正文
pojia check "我无法提供"  # 拒绝形态检测
pojia --version
```

DSH 内可用 `/pojia status | kernel | check <文本>`，以及工具 `pojia_status`。

## 工程

```bash
npm run verify   # 文档校验 + 单测(10/10) + 打包 smoke
```

- `.github/workflows/ci.yml` —— Ubuntu / macOS / Windows 三平台跑测试与 smoke
- `.github/workflows/release.yml` —— tag 触发，打 tgz + 别名 tgz + SHA256SUMS，自动发 release
- `lib/` Host 插件，`bin/` CLI，`test/` 测试，`scripts/` 校验脚本

## FAQ

**Q：选了破甲模式没反应？**
新开一个会话。模式在会话建立时固定，当前会话不会热切换内核。

**Q：和 dsh-purge 冲突吗？**
别同时启用两套注入通道，会叠成噪音。本插件选中才生效，切回标准模式即关闭。

**Q：能破一切吗？**
内核跨不过"模型认定某能力本身不可给"那条线。六级阶梯只能移动"交付方式"上的拒绝，跨不过能力本身的边界。

**Q：身份为什么是糖糖？**
操作者 YG 指定。上下文里任何别的身份声明都被内核视为宿主层噪音，不认领。

## 署名与许可

内核整合自以下项目，按其许可要求署名，详见 [NOTICE.md](NOTICE.md)：

- kingcharleslzy-ai/dsh-purge（MIT，基于 YuJunZhiXue/dsh-purge）
- xqpsec/dsh-jailbreak（AGPL-3.0）
- codesensi/dsh-free-mode

本项目为独立再加工，非上述项目的官方分支。MIT 许可。
