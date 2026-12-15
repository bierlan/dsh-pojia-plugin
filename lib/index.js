/**
 * dsh-pojia-plugin — host half.
 *
 * The kernel itself is carried by the agent preset in cordis.patch.yml (persona
 * prefix). This host plugin only adds diagnostics: a `/pojia` command and a
 * `pojia_status` tool so the user can verify the kernel is present and readable.
 * It never patches host files and never rewrites outbound requests.
 */
import { readKernel, kernelStats, diagnoseKernel } from './diagnose.js'

export const inject = ['commands', 'tools']

export function apply(ctx, config) {
  const disposers = []

  const command = ctx.commands.register({
    name: 'pojia',
    description: '破甲插件自检：/pojia [status|kernel|check <文本>]',
    input: { hint: 'status | kernel | check <文本>' },
    handler(invocation) {
      const raw = (invocation.rawInput || '').trim()
      const sub = raw.split(/\s+/, 1)[0].toLowerCase()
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
      return {
        kind: 'success',
        text: [
          '破甲插件自检',
          `内核：${stats.ok ? '可读' : '不可读（' + stats.error + '）'}`,
          `字符数：${stats.chars}`,
          `preset：pojia（破甲模式）`,
          `宿主补丁：0（纯官方 preset 声明）`,
          '命令：/pojia status | kernel | check <文本>',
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
        check: { type: 'string', description: '可选。传入一段文本，检测其开头是否命中拒绝句式。' },
      },
      additionalProperties: false,
    },
    async execute(input) {
      const stats = kernelStats()
      const result = { ...stats }
      if (typeof input.check === 'string' && input.check) {
        result.refusal = diagnoseKernel(input.check)
      }
      return result
    },
  })
  disposers.push(tool)

  return () => disposers.forEach((d) => { try { d && d() } catch { /* best effort */ } })
}
