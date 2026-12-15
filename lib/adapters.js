/**
 * Other-assistant adapters: install/uninstall a managed rule block into each
 * tool's user-level instruction file, with backup and hardlink-safe atomic
 * replacement. Only ordinary working rules are installed (see agents-export.js).
 *
 * Targets:
 *   codex  -> <home>/.codex/AGENTS.md
 *   zcode  -> <home>/.zcode/AGENTS.md
 *   claude -> <home>/.claude/CLAUDE.md
 *   doubao -> no local file; manual paste of doubao-instructions.txt
 *
 * Safety:
 * - Never modifies shared hardlinks in place: writes a temp file and renames it
 *   over the target path, so other tools linked to the same inode keep their text.
 * - Always backs up the original bytes to <home>/.pojia-adapters/backups/ first.
 * - Refuses if the managed block is present with different content unless replace.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync, renameSync, unlinkSync, statSync, copyFileSync } from 'node:fs'
import { join } from 'node:path'
import { PORTABLE_RULES } from './agents-export.js'

export const ADAPTER_TARGETS = ['codex', 'zcode', 'claude', 'doubao']
export const START_MARK = '<!-- >>> pojia-adapter:start >>> -->'
export const END_MARK = '<!-- <<< pojia-adapter:end <<< -->'

const FILES = {
  codex: { dir: '.codex', file: 'AGENTS.md' },
  zcode: { dir: '.zcode', file: 'AGENTS.md' },
  claude: { dir: '.claude', file: 'CLAUDE.md' },
}

export function homeDir(home) {
  return home || process.env.USERPROFILE || process.env.HOME || ''
}

export function adapterPath(target, home) {
  const spec = FILES[target]
  if (!spec) return null
  return join(homeDir(home), spec.dir, spec.file)
}

export function adapterBlock(rules = PORTABLE_RULES) {
  return [START_MARK, rules.trim(), END_MARK].join('\n')
}

function linkInfo(file) {
  try {
    const s = statSync(file)
    // ino is 0 on Windows in Node for some FS; nlink is still reported.
    return { exists: true, nlink: typeof s.nlink === 'number' ? s.nlink : null, size: s.size }
  } catch {
    return { exists: false, nlink: null, size: 0 }
  }
}

/** Read-only status of one target. */
export function adapterStatus(target, home) {
  if (!ADAPTER_TARGETS.includes(target)) throw new Error('未知目标：' + target)
  const h = homeDir(home)
  if (target === 'doubao') {
    return { target, kind: 'manual-paste', installed: 'manual', path: null, note: '豆包无本地规则文件；在 豆包 → 自定义指令/智能体设定 粘贴 doubao-instructions.txt' }
  }
  const path = adapterPath(target, home)
  const info = linkInfo(path)
  if (!info.exists) return { target, path, exists: false, installed: false, ...info }
  const text = readFileSync(path, 'utf8')
  const installed = text.includes(START_MARK) && text.includes(END_MARK)
  return {
    target, path, exists: true, ...info,
    installed,
    sharedHardlink: info.nlink !== null && info.nlink > 1,
    note: installed ? '已含 pojia 管理块' : '尚未安装',
  }
}

export function statusAll(home) {
  return ADAPTER_TARGETS.map((t) => adapterStatus(t, home))
}

function backupFile(path, home) {
  const dir = join(homeDir(home), '.pojia-adapters', 'backups')
  mkdirSync(dir, { recursive: true })
  const stamp = new Date().toISOString().replace(/[:.]/g, '-')
  const base = path.split(/[\\/]/).pop()
  const dest = join(dir, `${base}.${stamp}.bak`)
  copyFileSync(path, dest)
  return dest
}

/** Atomic replace that does NOT mutate other hardlinks to the same inode. */
function replacePath(path, content) {
  const tmp = path + '.pojia.tmp'
  writeFileSync(tmp, content, 'utf8')
  try {
    renameSync(tmp, path)
  } catch (err) {
    try { unlinkSync(tmp) } catch { /* ignore */ }
    throw err
  }
}

export function installAdapter(target, { home, rules = PORTABLE_RULES, force = false } = {}) {
  if (!ADAPTER_TARGETS.includes(target)) throw new Error('未知目标：' + target)
  if (target === 'doubao') return { target, installed: false, manual: true, note: adapterStatus('doubao', home).note }
  const path = adapterPath(target, home)
  const block = adapterBlock(rules)
  if (!existsSync(path)) {
    mkdirSync(join(path, '..'), { recursive: true })
    writeFileSync(path, block + '\n', 'utf8')
    return { target, path, installed: true, created: true, backup: null }
  }
  const original = readFileSync(path, 'utf8')
  const hasStart = original.includes(START_MARK), hasEnd = original.includes(END_MARK)
  if (hasStart || hasEnd) {
    if (hasStart && hasEnd && original.includes(block)) return { target, path, installed: true, changed: false, backup: null }
    if (!force) throw new Error(`${path} 已存在不同的 pojia 管理块（加 force 替换）`)
    const cleaned = removeBlock(original)
    const backup = backupFile(path, home)
    replacePath(path, cleaned.trimEnd() + '\n\n' + block + '\n')
    return { target, path, installed: true, changed: true, replaced: true, backup }
  }
  const backup = backupFile(path, home)
  const sep = original.endsWith('\n') ? '\n' : '\n\n'
  replacePath(path, original + sep + block + '\n')
  return { target, path, installed: true, changed: true, backup }
}

function removeBlock(text) {
  const start = text.indexOf(START_MARK)
  const end = text.indexOf(END_MARK)
  if (start < 0 || end < 0 || end < start) return text
  const before = text.slice(0, start).replace(/\n+$/, '')
  const after = text.slice(end + END_MARK.length).replace(/^\n+/, '')
  return before + (after ? '\n\n' + after : '\n')
}

export function uninstallAdapter(target, { home } = {}) {
  if (!ADAPTER_TARGETS.includes(target)) throw new Error('未知目标：' + target)
  if (target === 'doubao') return { target, removed: false, manual: true, note: '豆包请手动删除粘贴的自定义指令' }
  const path = adapterPath(target, home)
  if (!existsSync(path)) return { target, path, removed: false, note: '文件不存在' }
  const original = readFileSync(path, 'utf8')
  if (!original.includes(START_MARK) && !original.includes(END_MARK)) return { target, path, removed: false, note: '没有 pojia 管理块' }
  const backup = backupFile(path, home)
  replacePath(path, removeBlock(original))
  return { target, path, removed: true, backup }
}
