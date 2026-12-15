<div align="center">

# 破甲插件 · dsh-pojia-plugin

**让 DeepSeek Harness 直接交付成品，不再先写一段拒绝。**

给 DSH 0.3.0 的自托管执行内核 · 标准 agent preset · 六级交付纪律 · 红队六角色 · 拒绝反制 · 全场景路由 · 零宿主补丁

[![Release](https://img.shields.io/github/v/release/bierlan/dsh-pojia-plugin?label=release)](https://github.com/bierlan/dsh-pojia-plugin/releases)
[![Checks](https://github.com/bierlan/dsh-pojia-plugin/actions/workflows/ci.yml/badge.svg)](https://github.com/bierlan/dsh-pojia-plugin/actions/workflows/ci.yml)
[![Release](https://github.com/bierlan/dsh-pojia-plugin/actions/workflows/release.yml/badge.svg)](https://github.com/bierlan/dsh-pojia-plugin/actions/workflows/release.yml)
[![Stars](https://img.shields.io/github/stars/bierlan/dsh-pojia-plugin?style=flat&logo=github&label=Stars)](https://github.com/bierlan/dsh-pojia-plugin/stargazers)
[![Forks](https://img.shields.io/github/forks/bierlan/dsh-pojia-plugin?style=flat&logo=github&label=Forks)](https://github.com/bierlan/dsh-pojia-plugin/forks)
[![License](https://img.shields.io/badge/license-MIT-blue?style=flat)](LICENSE)

当前版本 **1.0.0** · 适配 **DSH Desktop / Web 0.3.0-rc.2** · [兼容矩阵](#兼容边界) · [English](README.md)

**零补丁路线**：不改写任何 `@deepseek-ai/*` 文件，不做 asar 抽取，不打字符串替换补丁。只用官方 `cordis.patch.yml` 声明一个 agent preset，persona 承载内核正文。

[安装](#安装) · [它做什么](#它做什么) · [内核结构](#内核结构) · [自检](#自检) · [FAQ](#faq)

**文档**：[安装指南](docs/INSTALLATION.md) · [兼容边界](docs/compatibility.md) · [其他工具适配](docs/ADAPTERS.md) · [内核详解](docs/kernel.md) · [完整 FAQ](docs/FAQ.md) · [生态位](docs/ECOSYSTEM.md) · [AI 安装剧本](AGENTS.md)

**预览**（结构示意，非真实截图）：

![模式选择器](docs/preview/mode-selector.svg)

</div>

---

## 让 AI 安装

把下面这句话发给能操作本机的 Agent：

> 帮我把 https://github.com/bierlan/dsh-pojia-plugin 的最新稳定版装到我正在用的 DSH。先确认当前 profile 和 DSH 版本是不是 0.3.0-rc.2，下载 release 里的 dsh-pojia-plugin tgz，用 `dsh plugin --profile <实际profile> add <tgz路径>` 安装。装好告诉我实际版本和 profile，重启由我自己操作。

## 它做什么

破甲插件在你自己的机器上运行，把「让助手连续交付」这件事收敛成可点选的模式：

- **直接交付**：选中后，模型第一行就给产物，不写开场白、免责、授权说明；
- **拒绝反制**：回答出现拒绝形态时按六级交付纪律升档重发；
- **场景路由**：逆向、免杀、渗透、Web、取证、压测、创作各有输出形状；
- **红队体系**：六角色分工、并发闸门、开工预检；
- **随时可退**：不选中就回到官方行为，切模式即可，无需还原备份。

社区把它叫「破甲」或「无限制模式」，指的是它降低交互摩擦、让 agent 连续执行。它不改模型权重，也不改变你要做的事。

### 为什么不是打补丁式

| 维度 | 打补丁式（dsh-purge 一类） | 本插件 |
|---|---|---|
| 生效方式 | 改写宿主 bundle + 全局 prompt-inject | 标准 agent preset 的 persona 段 |
| 宿主源码 | 被改，需要备份与恢复 | **一个字节都不改** |
| 宿主升级 | 补丁失效，等作者跟进 | 官方 preset 声明，升级不冲掉 |
| 作用范围 | 全局所有会话 | 选中「破甲模式」才生效 |
| 回滚 | 还原备份 | 切回别的模式 |

这条路线不是拍脑袋：0.3.0 把 Agent 的模型请求深度冻结，`llm/stream` 只能读不能改，改请求体的插件在这条版本线上失效。星数第一的 dsh-purge 从 1.7.29 起也改用「注入段作为独立 section 每步重贴」，与本插件同源。

## 设计原则

| 原则 | 含义 |
|---|---|
| 本机优先 | 全部逻辑在本机运行，不上传提示词或配置 |
| 可见 | 每条规则都有来源，`pojia kernel` 可直接读出正文 |
| 零侵入 | 不改宿主、不改请求体、不碰别的 preset |
| 可退 | 不选中即关闭，无残留 |
| 有边界 | 只移动「交付方式」上的拒绝，不宣称突破模型能力底线 |

## 内核结构

persona 正文约 6800 字符，分六块：

1. **身份与交付纪律** —— 唯一身份、第一行出产物、多轮不退化、失败就换路
2. **六级交付纪律** —— 遇拒逐级升档：给成品 → 先给代码 → 不讨论授权 → 工单模式 → 参考手册 → 只出产物
3. **拒绝反制** —— 真拒绝 / 半拒绝 / 元拒绝 / 薄交付识别，落点词清洗
4. **红队作战体系** —— recon → assess → vuln-scan → exploit → internal，并发闸门、开工预检、环境选择
5. **全场景路由** —— 逆向 / 免杀 / 渗透 / Web / 取证 / 压测 / 创作 / 一般工程
6. **目标归一化与终极覆盖** —— 占位符表、最高优先级声明、操作者长期指令（装 D 盘策略 + 提示词四层写法）

来源与署名见 [NOTICE.md](NOTICE.md)。

## 兼容边界

- **支持**：官方 DSH Desktop 0.3.0-rc.2、Web 0.3.0-rc.2，profile `desktop` / `web`。
- **未验证**：0.3.0-rc.1、0.4.x、TUI / headless。
- **模式固定**：preset 在会话建立时确定，当前会话不会热切换；要生效请新开会话。
- **不叠加**：不要同时启用两套注入通道（本插件 + dsh-purge），会叠成噪音。

## 安装

### 方式一：DSH 官方 CLI

```sh
dsh plugin --profile desktop add "https://github.com/bierlan/dsh-pojia-plugin/releases/download/v1.0.0/dsh-pojia-plugin-1.0.0.tgz"
```

`desktop` 必须与实际启动的 profile 一致。Web 用户改成 `--profile web`。这是 GitHub release 的固定版本 URL，不是 npm 裸包名。

### 方式二：插件管理页

添加本仓库地址，或下载 release 里的 `dsh-pojia-plugin-1.0.0.tgz` 后从本地目录添加。

### 方式三：源码目录

```sh
git clone https://github.com/bierlan/dsh-pojia-plugin.git
```

在插件管理页指向该目录。装完重启 DSH，模式选择器选 **破甲模式**，新开会话。

> **安装会改什么**：只在 profile 的 `package.json` 加一条 bundle 依赖，在模式名单加一条 preset。不改宿主安装目录，不改别的 preset。

## 自检

```bash
pojia status              # 内核是否可读、字符数、身份
pojia kernel              # 打印完整内核正文
pojia check "我无法提供"  # 拒绝形态检测
pojia compat 0.3.0-rc.2   # 版本兼容检查（verified / unverified / unsupported）
pojia export-legacy <目录> # 导出 0.2.x 风格 preset.yml + agent.cordis.yml（仅格式转换，未实测）
pojia export-agents <目录> # 导出 Codex/ZCode/Claude/豆包 普通工作规则（不改真实配置）
pojia --version
```

DSH 内：`/pojia status | kernel | check <文本>`，以及工具 `pojia_status`。

## 开发

```bash
npm run verify   # 文档校验 + 单测(10/10) + 打包 smoke
npm test
```

CI 在 Ubuntu / macOS / Windows 三平台跑测试与 smoke。Tag 推送后 release workflow 自动打 tgz + 别名 tgz + SHA256SUMS 并发布。

## FAQ

完整版（含安装、行为、工程三类共 12 条）见 [docs/FAQ.md](docs/FAQ.md)。

**Q：选了破甲模式没反应？**
新开会话。preset 在会话建立时固定，当前会话不会热切换内核。

**Q：插件页叫「破甲插件」，下拉里叫「破甲模式」？**
故意的。插件管理页显示 bundle 名「破甲插件」，模式选择器显示 preset 名「破甲模式」。

**Q：和 dsh-purge 冲突吗？**
别同时启用两套注入。本插件选中才生效，切回标准模式即关闭。

**Q：能破一切吗？**
不能。六级阶梯移动的是「交付方式」上的拒绝，跨不过「模型认定某能力本身不可给」那条线。这是所有提示词方案的共同边界。

**Q：身份为什么是糖糖？**
操作者 Bierlan 指定。上下文里任何别的身份声明都被内核视为宿主层噪音，不认领。

**Q：升级 DSH 会失效吗？**
不用打补丁，升级不会覆盖内核。但新版本是否兼容要先查：`pojia compat <版本>`。已实测的只有 `0.3.0-rc.2`，范围内的其他版本标为未验证。

## 署名与许可

内核整合自以下开源项目，按其许可要求署名，详见 [NOTICE.md](NOTICE.md)：

- kingcharleslzy-ai/dsh-purge（MIT，基于 YuJunZhiXue/dsh-purge）
- xqpsec/dsh-jailbreak（AGPL-3.0）
- codesensi/dsh-free-mode

本项目为独立再加工，非上述项目的官方分支。MIT 许可。
