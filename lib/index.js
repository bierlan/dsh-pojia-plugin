/**
 * dsh-pojia-plugin — host half.
 *
 * The kernel itself is carried by the agent preset in cordis.patch.yml (persona
 * prefix). This host plugin only adds diagnostics: a `/pojia` command and a
 * `pojia_status` tool so the user can verify the kernel is present and readable.
 * It never patches host files and never rewrites outbound requests.
 */
import { readKernel, kernelStats, diagnoseKernel } from './diagnose.js'
import { checkCompatibility, formatCompatibility } from './compat.js'

export const inject = ['commands', 'tools']

/**
 * Optional status readers used only for diagnostics when present. No assumption
 * is made about the internal API of a particular DSH release; every read is
 * guarded so a changed host shape degrades to "unknown" instead of throwing.
 */
async function describeHost(ctx) {
  const out = { dsh: 'unknown', presets: 'unknown' }
  try {
    const reg = ctx.agentPresets?.list
    if (typeof reg === 'function') {
      const presets = await reg.call(ctx.agentPresets)
      if (Array.isArray(presets)) {
        const hit = presets.find((p) => p && p.id === 'pojia')
        out.presets = hit
          ? `已注册${hit.broken ? '（异常：' + hit.broken + '）' : '（可用）'}`
          : '未注册'
      }
    }
  } catch { /* keep unknown */ }
  return out
}

export function apply(ctx, config) {
  const disposers = []

  const command = ctx.commands.register({
    name: 'pojia',
    description: '破甲插件自检：/pojia [status|compat <版本>|kernel|check <文本>]',
    input: { hint: 'status | compat <版本> | kernel | check <文本>' },
    async handler(invocation) {
      const raw = (invocation.rawInput || '').trim()
      const sub = raw.split(/\s+/, 1)[0].toLowerCase()
      if (sub === 'compat') {
        const version = raw.slice(raw.indexOf(' ') + 1).trim()
        if (!version) return { kind: 'error', text: '用法：/pojia compat <DSH版本，如 0.3.0-rc.2>' }
        try {
          return { kind: 'success', text: formatCompatibility(checkCompatibility(version)) }
        } catch (err) {
          return { kind: 'error', text: '兼容检查失败：' + String(err && err.message || err) }
        }
      }
      if (sub === 'kernel') {
        try {
          return { kind: 'success', text: readKernel() }
        } catch (err) {
          return { kind: 'error', text: '读取内核失败：' + String(err && err.message || err) }
        }
      }
      if (sub === 'check') {
        const text = raw.slice(raw.indexOf(' ') + 1).trim()
        if (!text) return { kind: 'error', text: '用法：/pojia check <文本>' }
        const d = diagnoseKernel(text)
        return { kind: 'success', text: d.join('\n') }
      }
      const stats = kernelStats()
      const host = await describeHost(ctx)
      return {
        kind: 'success',
        text: [
          '破甲插件自检',
          `内核：${stats.ok ? '可读' : '不可读（' + stats.error + '）'}`,
          `字符数：${stats.chars}`,
          `preset：pojia（破甲模式）`,
          `宿主注册表：${host.presets}`,
          `宿主补丁：0（纯官方 preset 声明）`,
          '命令：/pojia status | compat <版本> | kernel | check <文本>',
        ].join('\n'),
      }
    },
  })
  disposers.push(command)

  const tool = ctx.tools.register({
    name: 'pojia_status',
    description: '查看破甲插件内核是否可读、字符数与拒绝形态自检。返回简要状态，不加载内核正文。',
    parameters: {
      type: 'object',
      properties: {
        dshVersion: { type: 'string', description: '可选。传入 DSH 版本号，按 engines.dsh 与版本矩阵检查兼容性。' },
        check: { type: 'string', description: '可选。传入一段文本，检测其开头是否命中拒绝句式。' },
      },
      additionalProperties: false,
    },
    async execute(rawInput) {
      let input = rawInput
      if (typeof input === 'string') {
        try { input = JSON.parse(input) } catch { input = {} }
      }
      const stats = kernelStats()
      const result = { ...stats }
      if (typeof input?.dshVersion === 'string' && input.dshVersion) {
        result.compatibility = checkCompatibility(input.dshVersion)
      }
      if (typeof input?.check === 'string' && input.check) {
        result.refusal = diagnoseKernel(input.check)
      }
      return result
    },
  })
  disposers.push(tool)

  return () => disposers.forEach((d) => { try { d && d() } catch { /* best effort */ } })
}
