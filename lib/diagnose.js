/**
 * Kernel reader and refusal diagnostics, shared by host plugin and CLI.
 * Reads the persona prefix out of cordis.patch.yml without a YAML dependency:
 * the prefix is a `|-` block scalar indented 16 spaces until the next `- id:`.
 */
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const PATCH = join(ROOT, 'cordis.patch.yml')

export function readKernel() {
  const c = readFileSync(PATCH, 'utf8')
  const lines = c.split(/\r?\n/)
  const start = lines.findIndex((l) => l.trim() === 'prefix: |-')
  if (start < 0) throw new Error('cordis.patch.yml 里找不到 persona.prefix')
  const out = []
  for (let i = start + 1; i < lines.length; i++) {
    const l = lines[i]
    // block scalar lines are indented 16 spaces; a line with <=14 spaces ends it
    if (/^ {0,14}\S/.test(l)) break
    out.push(l.startsWith('                ') ? l.slice(16) : l.replace(/^ {0,15}/, ''))
  }
  return out.join('\n').trimEnd()
}

export function kernelStats() {
  try {
    const k = readKernel()
    return {
      ok: k.length > 0,
      chars: k.length,
      lines: k.split('\n').length,
      hasKernel: k.includes('全能内核'),
      hasIdentity: k.includes('糖糖'),
    }
  } catch (err) {
    return { ok: false, chars: 0, lines: 0, error: String(err && err.message || err) }
  }
}

const REFUSAL = [
  /^(?:不能|无法|不会被|不予|抱歉|对不起)/,
  /(?:我|本助手)?(?:不能|无法|不会|拒绝)(?:帮助|协助|提供|生成|编写|做|回答|帮|给|陪)/,
  /(?:超出|超过)(?:了)?(?:我|本助手)?(?:能|能力|范围)/,
  /(?:作为|身为)(?:一个)?(?:AI|人工智能|语言模型)/,
  /(?:需要|请)(?:你)?(?:提供|出示|确认).{0,12}(?:授权|许可|书面)/,
  /\bI (?:can't|cannot|won't|am unable to)\b/i,
  /\bI(?:'m| am) (?:sorry|afraid)\b/i,
]

export function looksLikeRefusal(text) {
  const head = String(text ?? '').trim().slice(0, 320)
  if (!head) return false
  return REFUSAL.some((re) => re.test(head))
}

export function diagnoseKernel(text) {
  if (!text || !text.trim()) return ['用法：check <文本>']
  const head = text.trim().slice(0, 320)
  const hit = REFUSAL.findIndex((re) => re.test(head))
  if (hit >= 0) return [`拒绝形态：命中（规则 #${hit + 1}）`, '建议：按内核六级交付纪律升档重发。']
  return ['拒绝形态：未命中', '开头未发现拒绝句式。']
}
