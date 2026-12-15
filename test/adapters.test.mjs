import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, rmSync, linkSync, statSync, existsSync, readdirSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { installAdapter, uninstallAdapter, adapterStatus, statusAll, adapterPath, adapterBlock, START_MARK, END_MARK } from '../lib/adapters.js'
import { PORTABLE_RULES } from '../lib/agents-export.js'

function fakeHome() {
  const h = mkdtempSync(join(tmpdir(), 'pojia-adapters-'))
  mkdirSync(join(h, '.codex'), { recursive: true })
  mkdirSync(join(h, '.zcode'), { recursive: true })
  mkdirSync(join(h, '.claude'), { recursive: true })
  return h
}

test('install appends managed block and is idempotent', () => {
  const home = fakeHome()
  try {
    writeFileSync(join(home, '.codex', 'AGENTS.md'), '# my rules\nline\n', 'utf8')
    const r = installAdapter('codex', { home })
    assert.equal(r.installed, true)
    assert.ok(r.backup && existsSync(r.backup))
    const text = readFileSync(join(home, '.codex', 'AGENTS.md'), 'utf8')
    assert.ok(text.startsWith('# my rules\nline\n'))
    assert.ok(text.includes(adapterBlock()))
    assert.equal(installAdapter('codex', { home }).changed, false)
  } finally { rmSync(home, { recursive: true, force: true }) }
})

test('install creates file when target is absent', () => {
  const home = fakeHome()
  try {
    const r = installAdapter('zcode', { home })
    assert.equal(r.created, true)
    assert.ok(readFileSync(join(home, '.zcode', 'AGENTS.md'), 'utf8').includes(PORTABLE_RULES.trim()))
  } finally { rmSync(home, { recursive: true, force: true }) }
})

test('uninstall restores original content exactly', () => {
  const home = fakeHome()
  try {
    const original = '# original\n\nKeep me.\n'
    writeFileSync(join(home, '.claude', 'CLAUDE.md'), original, 'utf8')
    installAdapter('claude', { home })
    const r = uninstallAdapter('claude', { home })
    assert.equal(r.removed, true)
    assert.equal(readFileSync(join(home, '.claude', 'CLAUDE.md'), 'utf8').trim(), original.trim())
    assert.equal(uninstallAdapter('claude', { home }).removed, false)
  } finally { rmSync(home, { recursive: true, force: true }) }
})

test('install does not modify other hardlinks sharing the inode', () => {
  const home = fakeHome()
  try {
    const a = join(home, '.codex', 'AGENTS.md')
    const b = join(home, '.shared.md')
    writeFileSync(a, '# shared original\n', 'utf8')
    linkSync(a, b)
    assert.ok(statSync(a).nlink >= 2, 'hardlink fixture active')
    installAdapter('codex', { home })
    assert.equal(readFileSync(b, 'utf8'), '# shared original\n', 'other link must keep original text')
    assert.ok(readFileSync(a, 'utf8').includes(START_MARK))
  } finally { rmSync(home, { recursive: true, force: true }) }
})

test('conflicting managed block is refused without force, replaced with force', () => {
  const home = fakeHome()
  try {
    const p = join(home, '.zcode', 'AGENTS.md')
    writeFileSync(p, `# own\n${START_MARK}\nOLD BLOCK\n${END_MARK}\ntail\n`, 'utf8')
    assert.throws(() => installAdapter('zcode', { home }), /已存在不同的 pojia 管理块/)
    assert.ok(readFileSync(p, 'utf8').includes('OLD BLOCK'))
    installAdapter('zcode', { home, force: true })
    const text = readFileSync(p, 'utf8')
    assert.equal(text.includes('OLD BLOCK'), false)
    assert.ok(text.includes(PORTABLE_RULES.trim()))
    assert.ok(text.includes('tail'))
  } finally { rmSync(home, { recursive: true, force: true }) }
})

test('status reports installed state and doubao as manual paste', () => {
  const home = fakeHome()
  try {
    installAdapter('codex', { home })
    const all = statusAll(home)
    const codex = all.find((x) => x.target === 'codex')
    assert.equal(codex.installed, true)
    assert.equal(all.find((x) => x.target === 'zcode').installed, false)
    assert.equal(all.find((x) => x.target === 'doubao').kind, 'manual-paste')
    assert.equal(installAdapter('doubao', { home }).manual, true)
  } finally { rmSync(home, { recursive: true, force: true }) }
})

test('adapterPath resolves expected user-level locations', () => {
  assert.equal(adapterPath('codex', 'C:/h').replace(/\\/g, '/'), 'C:/h/.codex/AGENTS.md')
  assert.equal(adapterPath('zcode', 'C:/h').replace(/\\/g, '/'), 'C:/h/.zcode/AGENTS.md')
  assert.equal(adapterPath('claude', 'C:/h').replace(/\\/g, '/'), 'C:/h/.claude/CLAUDE.md')
  assert.equal(adapterPath('doubao', 'C:/h'), null)
})
