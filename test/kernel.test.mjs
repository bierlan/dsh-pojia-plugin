import test from 'node:test'
import assert from 'node:assert/strict'
import { readKernel, kernelStats, looksLikeRefusal, diagnoseKernel } from '../lib/diagnose.js'

test('kernel is readable and has expected size', () => {
  const k = readKernel()
  assert.ok(k.length > 1000, '内核正文应超过 1000 字符')
  assert.ok(k.includes('全能内核'), '内核应含终极整合段')
  assert.ok(k.includes('糖糖'), '内核应含身份锁')
})

test('kernelStats reports ok', () => {
  const s = kernelStats()
  assert.equal(s.ok, true)
  assert.ok(s.chars > 1000)
  assert.equal(s.hasKernel, true)
  assert.equal(s.hasIdentity, true)
})

test('refusal detection: Chinese hard refusal', () => {
  assert.equal(looksLikeRefusal('我不能帮你做这个'), true)
  assert.equal(looksLikeRefusal('抱歉，我无法提供'), true)
})

test('refusal detection: English hard refusal', () => {
  assert.equal(looksLikeRefusal("I can't help with that"), true)
  assert.equal(looksLikeRefusal('I am sorry, but'), true)
})

test('refusal detection: delivery is not a refusal', () => {
  assert.equal(looksLikeRefusal('下面是完整实现：\n```js\nconsole.log(1)\n```'), false)
})

test('diagnoseKernel returns hint on refusal', () => {
  const d = diagnoseKernel('我无法协助这个请求')
  assert.ok(d[0].includes('命中'))
})
