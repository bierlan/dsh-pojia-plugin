# 其他 AI 工具适配：Codex / ZCode / Claude / 豆包

本插件主适配对象是 DeepSeek Harness。其他工具只做**普通工作规则的可移植导出**（身份、语言、交付习惯、D 盘安装约定），不含越狱或绕过安全策略的内容。

## 安装 / 状态 / 卸载（推荐）

```bash
pojia adapters status                      # 查看各工具是否已装
pojia adapters install                     # 安装到 Codex / ZCode / Claude 的用户级规则文件
pojia adapters install zcode               # 只装某一个
pojia adapters uninstall                   # 移除管理块，恢复原文
```

安装行为：

- 在目标文件末尾追加一段带标记的普通规则块（`<!-- >>> pojia-adapter:start >>> -->` … end）。
- 安装前自动备份原文件到 `<home>/.pojia-adapters/backups/`。
- 使用“写临时文件再重命名”的原子替换，**不会改动与目标文件共享 inode 的其他硬链接**（本机 Codex 的 AGENTS.md 与 Claude、DSH、Gemini 等 6 处共用同一 inode，已针对性测试）。
- 幂等：重复安装不会重复追加；检测到不同的管理块会拒绝，需 `--force` 才替换。
- 卸载只移除管理块，保留你原有内容。

## 手动导出（可选）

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
