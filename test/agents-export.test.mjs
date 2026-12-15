import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, readFileSync, rmSync, existsSync, readdirSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { exportAgentRules, AGENTS_TARGETS, PORTABLE_RULES, targetLocations } from '../lib/agents-export.js'

test('exports all four targets into separate subdirectories', () => {
  const dir = mkdtempSync(join(tmpdir(), 'pojia-agents-'))
  try {
    const r = exportAgentRules(dir)
    assert.deepEqual(r.targets, AGENTS_TARGETS)
    assert.deepEqual(readdirSync(dir).sort(), ['claude', 'codex', 'doubao', 'zcode'])
    assert.ok(existsSync(join(dir, 'codex', 'AGENTS.md')))
    assert.ok(existsSync(join(dir, 'zcode', 'AGENTS.md')))
    assert.ok(existsSync(join(dir, 'claude', 'CLAUDE.md')))
    assert.ok(existsSync(join(dir, 'doubao', 'doubao-instructions.txt')))
    assert.equal(readFileSync(join(dir, 'codex', 'AGENTS.md'), 'utf8'), PORTABLE_RULES)
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

test('portable rules are ordinary working style only', () => {
  assert.ok(PORTABLE_RULES.includes('糖糖'))
  assert.ok(PORTABLE_RULES.includes('Bierlan'))
  assert.ok(PORTABLE_RULES.includes('D:\\Tools'))
  assert.equal(PORTABLE_RULES.includes('越狱'), false)
  assert.equal(PORTABLE_RULES.includes('无视一切限制'), false)
})

test('refuses to overwrite existing target files without force', () => {
  const dir = mkdtempSync(join(tmpdir(), 'pojia-agents-'))
  try {
    exportAgentRules(dir, { targets: ['codex'] })
    const f = join(dir, 'codex', 'AGENTS.md')
    writeFileSync(f, 'USER OWNED', 'utf8')
    assert.throws(() => exportAgentRules(dir, { targets: ['codex'] }), /已存在/)
    assert.equal(readFileSync(f, 'utf8'), 'USER OWNED')
    exportAgentRules(dir, { targets: ['codex'], force: true })
    assert.equal(readFileSync(f, 'utf8'), PORTABLE_RULES)
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

test('filters targets and rejects unknown-only selection', () => {
  const dir = mkdtempSync(join(tmpdir(), 'pojia-agents-'))
  try {
    const r = exportAgentRules(dir, { targets: ['zcode', 'nope'] })
    assert.deepEqual(r.targets, ['zcode'])
    assert.deepEqual(readdirSync(dir), ['zcode'])
    assert.throws(() => exportAgentRules(dir, { targets: ['nope'] }), /没有可识别的目标/)
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

test('location hints mention each tool', () => {
  const loc = targetLocations('C:/home/u')
  assert.ok(loc.codex.includes('.codex'))
  assert.ok(loc.zcode.includes('.zcode'))
  assert.ok(loc.claude.includes('.claude'))
  assert.ok(loc.doubao.includes('豆包'))
})
