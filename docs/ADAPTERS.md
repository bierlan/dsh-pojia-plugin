# 其他 AI 工具适配：Codex / ZCode / Claude / 豆包

本插件主适配对象是 DeepSeek Harness。其他工具只做**普通工作规则的可移植导出**（身份、语言、交付习惯、D 盘安装约定），不含越狱或绕过安全策略的内容。

## 一键导出

```bash
pojia export-agents <输出目录> [codex,zcode,claude,doubao] [--force]
```

输出目录结构（每个目标单独子目录，避免同名 AGENTS.md 互相覆盖）：

| 目标 | 生成文件 | 放到哪里 |
|---|---|---|
| Codex | `codex/AGENTS.md` | `%USERPROFILE%\.codex\AGENTS.md`（或项目根 AGENTS.md） |
| ZCode | `zcode/AGENTS.md` | `%USERPROFILE%\.zcode\AGENTS.md`（或项目根 AGENTS.md） |
| Claude | `claude/CLAUDE.md` | `%USERPROFILE%\.claude\CLAUDE.md` |
| 豆包 | `doubao/doubao-instructions.txt` | 豆包 → 设置 → 自定义指令（或智能体设定）粘贴全文 |

默认不覆盖已有文件，需要覆盖加 `--force`。**本命令只写到你指定的输出目录，不改上述任何工具的真实配置**；你用不用、是否手动复制，由你决定。

## 各工具规则位置说明

- **Codex**：用户级 `CODEX_HOME/AGENTS.md`（默认 `~/.codex/AGENTS.md`）或项目根 `AGENTS.md`，按最近作用域加载。
- **ZCode**：用户级 `~/.zcode/AGENTS.md` 或项目根 `AGENTS.md`。
- **Claude**：用户级 `~/.claude/CLAUDE.md` 或项目根 `CLAUDE.md`。
- **豆包**：网页/APP 里没有通用 `AGENTS.md` 文件读取机制，规则通过「自定义指令」或智能体设定粘贴生效，所以导出为纯文本。

参考来源（2026-12-15）：ZCode 配置文档（zai-org/ZCode）、agent 指令文件说明（levistack）、豆包自定义指令设置说明（volcengine 技术文章）。各工具可能随版本调整位置，以你本机实际版本为准。

## 你本机已存在同名文件

本机检查发现：
- `~/.codex/AGENTS.md` 已有 13040 字节现有规则，`config.toml` 指向现有指令配置；
- `~/.zcode/AGENTS.md` 已有 2550 字节现有配置；
- `~/.claude/CLAUDE.md` 已有 13040 字节现有规则。

因此工具**不会自动写入这些位置**，避免覆盖你已有配置。想合并时，把导出内容追加到你现有文件的末尾，或改用项目级 `AGENTS.md` 只对某个项目生效。
