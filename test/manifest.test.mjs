import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const read = (p) => readFileSync(join(ROOT, p), 'utf8')

test('package.json declares dsh engine range', () => {
  const p = JSON.parse(read('package.json'))
  assert.ok(p.engines.dsh, 'engines.dsh 必填')
  assert.ok(p.engines.dsh.includes('0.3.0-rc.2'))
  assert.equal(p.dsh.bundle.patch, './cordis.patch.yml')
})

test('patch declares pojia preset with kernel', () => {
  const c = read('cordis.patch.yml')
  assert.match(c, /id: preset-pojia/)
  assert.match(c, /name: 破甲模式/)
  assert.match(c, /prefix: \|-/)
  assert.match(c, /全能内核/)
})

test('locale files are valid JSON with meta', () => {
  for (const loc of ['zh', 'en']) {
    const j = JSON.parse(read(`locale/${loc}.json`))
    assert.ok(j.meta && j.meta.title && j.meta.description, `${loc} meta 缺失`)
  }
})

test('no tab characters in patch', () => {
  assert.equal(read('cordis.patch.yml').includes('\t'), false)
})
