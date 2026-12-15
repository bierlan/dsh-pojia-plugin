import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, readFileSync, existsSync, rmSync, writeFileSync, readdirSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { readPresetFromPatch, renderLegacyPreset, exportLegacyPreset, LEGACY_FORMAT } from '../lib/legacy-export.js'
import { readKernel } from '../lib/diagnose.js'

test('readPresetFromPatch extracts metadata and kernel', () => {
  const p = readPresetFromPatch()
  assert.equal(p.id, 'pojia')
  assert.equal(p.name, '破甲模式')
  assert.equal(p.order, 15)
  assert.ok(p.kernel.length > 5000, 'kernel should be full text')
  assert.ok(p.pluginCount >= 15, 'plugin count')
  assert.ok(p.description.length > 5)
})

test('kernel extracted by legacy export is identical to diagnose.readKernel', () => {
  const p = readPresetFromPatch()
  assert.equal(p.kernel, readKernel())
})

test('renderLegacyPreset outputs two files with proper content', () => {
  const files = renderLegacyPreset()
  assert.deepEqual(Object.keys(files).sort(), ['agent.cordis.yml', 'preset.yml'])
  assert.match(files['preset.yml'], /^name: 破甲模式$/m)
  assert.match(files['preset.yml'], /^order: 15$/m)
  assert.match(files['agent.cordis.yml'], /^- id: persona$/m)
  assert.match(files['agent.cordis.yml'], /^  name: '@deepseek-ai\/dsh-persona'$/m)
  assert.match(files['agent.cordis.yml'], /^\s+prefix: \|-$/m)
  assert.doesNotMatch(files['agent.cordis.yml'], /preset-pojia|dsh-agent-preset/, 'legacy file must not use new wrapper')
  assert.ok(files['agent.cordis.yml'].includes('你的名字是糖糖'))
  assert.ok(files['agent.cordis.yml'].includes('Bierlan'))
})

test('exportLegacyPreset writes files and refuses overwrite without force', () => {
  const dir = mkdtempSync(join(tmpdir(), 'pojia-legacy-'))
  try {
    const out = join(dir, 'pojia')
    const r = exportLegacyPreset(out)
    assert.equal(r.format, LEGACY_FORMAT)
    assert.ok(existsSync(join(out, 'preset.yml')))
    assert.ok(existsSync(join(out, 'agent.cordis.yml')))
    const before = readFileSync(join(out, 'agent.cordis.yml'), 'utf8')
    writeFileSync(join(out, 'agent.cordis.yml'), 'USER EDIT', 'utf8')
    assert.throws(() => exportLegacyPreset(out), /已存在/)
    assert.equal(readFileSync(join(out, 'agent.cordis.yml'), 'utf8'), 'USER EDIT', 'refusal must not clobber existing file')
    exportLegacyPreset(out, { force: true })
    assert.equal(readFileSync(join(out, 'agent.cordis.yml'), 'utf8'), before)
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

test('legacy export writes only the two preset files into its output directory', () => {
  const dir = mkdtempSync(join(tmpdir(), 'pojia-legacy-'))
  try {
    const out = join(dir, 'out')
    exportLegacyPreset(out)
    assert.deepEqual(readdirSync(out).sort(), ['agent.cordis.yml', 'preset.yml'])
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})
