import test from 'node:test'
import assert from 'node:assert/strict'
import { apply } from '../lib/index.js'

function mockCtx({ presets } = {}) {
  const registered = {}
  const ctx = {
    commands: { register(def) { registered.command = def; return () => { delete registered.command } } },
    tools: { register(def) { registered.tool = def; return () => { delete registered.tool } } },
    agentPresets: presets === undefined ? undefined : { list: async () => presets },
  }
  return { ctx, registered }
}

test('apply registers /pojia command and pojia_status tool', () => {
  const { ctx, registered } = mockCtx()
  const dispose = apply(ctx, {})
  assert.equal(registered.command.name, 'pojia')
  assert.equal(registered.tool.name, 'pojia_status')
  assert.equal(typeof dispose, 'function')
})

test('/pojia compat reports verified for 0.3.0-rc.2', async () => {
  const { ctx, registered } = mockCtx()
  apply(ctx, {})
  const r = await registered.command.handler({ rawInput: 'compat 0.3.0-rc.2' })
  assert.equal(r.kind, 'success')
  assert.match(r.text, /已验证/)
})

test('/pojia compat rejects out-of-range version with clear label', async () => {
  const { ctx, registered } = mockCtx()
  apply(ctx, {})
  const r = await registered.command.handler({ rawInput: 'compat 0.4.0' })
  assert.match(r.text, /不在 engines\.dsh 范围内/)
})

test('/pojia status survives a missing agentPresets service', async () => {
  const { ctx, registered } = mockCtx({ presets: undefined })
  apply(ctx, {})
  const r = await registered.command.handler({ rawInput: 'status' })
  assert.equal(r.kind, 'success')
  assert.match(r.text, /宿主注册表：unknown/)
})

test('/pojia status reports a registered preset and a broken one', async () => {
  const { ctx, registered } = mockCtx({ presets: [{ id: 'pojia' }] })
  apply(ctx, {})
  let r = await registered.command.handler({ rawInput: 'status' })
  assert.match(r.text, /宿主注册表：已注册（可用）/)
  const broken = mockCtx({ presets: [{ id: 'pojia', broken: 'x' }] })
  apply(broken.ctx, {})
  r = await broken.registered.command.handler({ rawInput: 'status' })
  assert.match(r.text, /异常：x/)
})

test('pojia_status tool handles string tool-call argument', async () => {
  const { ctx, registered } = mockCtx()
  apply(ctx, {})
  const r = await registered.tool.execute(JSON.stringify({ dshVersion: '0.3.0-rc.2', check: '我无法提供' }))
  assert.equal(r.ok, true)
  assert.equal(r.compatibility.compatibility, 'verified')
  assert.ok(r.refusal[0].includes('命中'))
})
