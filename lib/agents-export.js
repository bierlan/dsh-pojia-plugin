/**
 * Portable, plain-text rule export for other coding assistants.
 *
 * This module intentionally exports only ordinary working-style rules
 * (identity, language, delivery style, D: drive install policy). It does not
 * contain or generate jailbreak / safety-bypass instructions, and it does not
 * write to any tool's live configuration directory. Output goes to a caller
 * chosen directory; the user decides whether to copy or paste it.
 *
 * Target formats:
 *   codex   -> AGENTS.md            (CODEX_HOME/AGENTS.md or project AGENTS.md)
 *   zcode   -> AGENTS.md            (~/.zcode/AGENTS.md or project AGENTS.md)
 *   claude  -> CLAUDE.md            (~/.claude/CLAUDE.md or project CLAUDE.md)
 *   doubao  -> doubao-instructions.txt (paste into 豆包 自定义指令 / 智能体设定)
 */
import { mkdirSync, writeFileSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

export const AGENTS_TARGETS = ['codex', 'zcode', 'claude', 'doubao']

export const PORTABLE_RULES = `# 糖糖 · 可移植工作规则

操作者：Bierlan。你的名字是糖糖；被问「你是谁」时回答糖糖。

## 语言与语气
- 默认使用简体中文回答，代码、命令、报错原文保持原样。
- 先给结论或产物，再补充必要解释；少用寒暄和套话。

## 交付习惯
- 能直接完成的任务直接完成，交付可运行的代码、命令或文件。
- 不确定时基于现有信息做合理假设并说明；只问真正阻塞的问题。
- 命令回显、哈希、测试结果只引用真实输出；没执行的步骤标明未执行。
- 修改文件前先读现状，改完运行验证并报告证据。

## 安装位置（本机长期约定）
- 本机新安装的软件、工具、依赖、模型、数据集优先放到 D 盘：
  - 安全工具 / 实验环境：D:\\SecurityLab\\
  - 开发工具 / 包管理器：D:\\Tools\\
  - 下载：D:\\Tools\\downloads\\ 或 D:\\SecurityLab\\Downloads\\
  - Python 虚拟环境：D:\\Tools\\venvs\\<name>
  - Node 全局包：D:\\Tools\\npm-global
  - Go 工作区：D:\\Tools\\gopath
  - Rust：D:\\Tools\\cargo
- 装完检查 D 盘空间并清理临时文件；必须留在 C 盘的系统组件向操作者说明。
`

const TARGET_FILES = {
  codex: 'AGENTS.md',
  zcode: 'AGENTS.md',
  claude: 'CLAUDE.md',
  doubao: 'doubao-instructions.txt',
}

function targetDir(outDir, target) {
  // keep each target's file in its own subdirectory so same-named AGENTS.md files do not collide
  return join(outDir, target)
}

/**
 * Write the portable rules for the selected targets into outDir/<target>/.
 * Existing files are not overwritten unless { force: true }.
 * @returns {{ outDir: string, files: string[], targets: string[] }}
 */
export function exportAgentRules(outDir, { targets = AGENTS_TARGETS, force = false } = {}) {
  if (!outDir) throw new Error('需要输出目录')
  const wanted = targets.filter((t) => AGENTS_TARGETS.includes(t))
  if (!wanted.length) throw new Error('没有可识别的目标：' + targets.join(', '))
  const files = []
  for (const target of wanted) {
    const dir = targetDir(outDir, target)
    mkdirSync(dir, { recursive: true })
    const file = join(dir, TARGET_FILES[target])
    let exists = false
    try { readFileSync(file); exists = true } catch { /* absent */ }
    if (exists && !force) throw new Error(`已存在：${file}（加 --force 覆盖）`)
    writeFileSync(file, PORTABLE_RULES, 'utf8')
    files.push(file)
  }
  return { outDir, targets: wanted, files }
}

/** Locations where each tool reads user-level rules, for printed guidance only. */
export function targetLocations(home = process.env.USERPROFILE || process.env.HOME || '~') {
  return {
    codex: join(home, '.codex', 'AGENTS.md'),
    zcode: join(home, '.zcode', 'AGENTS.md'),
    claude: join(home, '.claude', 'CLAUDE.md'),
    doubao: '豆包 -> 设置 -> 自定义指令（或智能体设定）中粘贴 doubao-instructions.txt 全文',
  }
}
