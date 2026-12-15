#!/usr/bin/env node
import { readKernel, kernelStats, diagnoseKernel } from '../lib/diagnose.js'
import { checkCompatibility } from '../lib/compat.js'
import { exportLegacyPreset, renderLegacyPreset, LEGACY_FORMAT } from '../lib/legacy-export.js'
import { exportAgentRules, AGENTS_TARGETS, targetLocations } from '../lib/agents-export.js'
import { installAdapter, uninstallAdapter, statusAll, ADAPTER_TARGETS } from '../lib/adapters.js'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const pkg = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8'))
const [op = 'status', ...rest] = process.argv.slice(2)

function out(obj) { console.log(JSON.stringify(obj, null, 2)) }

try {
  if (op === '--version' || op === '-v') {
    console.log(pkg.version)
  } else if (op === 'status' || op === 'diagnose') {
    out({ version: pkg.version, dshTarget: pkg.dshTarget, ...kernelStats() })
  } else if (op === 'kernel') {
    console.log(readKernel())
  } else if (op === 'compat') {
    const version = rest.join(' ')
    if (!version) { console.error('用法：pojia compat <DSH版本>'); process.exit(2) }
    const result = checkCompatibility(version)
    out(result)
    if (!result.inRange) process.exitCode = 1
  } else if (op === 'export-agents') {
    const flags = rest.filter((a) => a.startsWith('--'))
    const positional = rest.filter((a) => !a.startsWith('--'))
    const dir = positional[0]
    if (!dir) { console.error('用法：pojia export-agents <输出目录> [codex,zcode,claude,doubao] [--force]'); process.exit(2) }
    const targets = positional[1] ? positional[1].split(',').map((s) => s.trim()).filter(Boolean) : AGENTS_TARGETS
    const r = exportAgentRules(dir, { targets, force: flags.includes('--force') })
    out({ ...r, note: '仅导出普通工作规则文件到指定目录，未修改任何工具的现有配置；是否使用由你决定', whereToPlace: targetLocations() })
  } else if (op === 'adapters') {
    const sub = rest[0] || 'status'
    const args = rest.slice(1)
    const homeFlag = args.includes('--home') ? args[args.indexOf('--home') + 1] : undefined
    const targets = args.filter((a) => !a.startsWith('--') && a !== homeFlag && ADAPTER_TARGETS.includes(a))
    const home = homeFlag
    if (sub === 'status') {
      out(statusAll(home))
    } else if (sub === 'install') {
      const list = targets.length ? targets : ADAPTER_TARGETS.filter((t) => t !== 'doubao')
      const results = []
      for (const t of list) {
        try { results.push(installAdapter(t, { home, force: args.includes('--force') })) }
        catch (err) { results.push({ target: t, installed: false, error: String(err && err.message || err) }) }
      }
      const failed = results.some((r) => r.error)
      out(results)
      if (failed) process.exitCode = 1
    } else if (sub === 'uninstall') {
      const list = targets.length ? targets : ADAPTER_TARGETS.filter((t) => t !== 'doubao')
      out(list.map((t) => uninstallAdapter(t, { home })))
    } else {
      console.error('用法：pojia adapters <status|install|uninstall> [codex zcode claude doubao] [--home <目录>] [--force]')
      process.exit(2)
    }
  } else if (op === 'export-legacy') {
    const args = rest.slice()
    const force = args.includes('--force')
    const dir = args.find((a) => !a.startsWith('--'))
    if (!dir) { console.error('用法：pojia export-legacy <输出目录> [--force]'); process.exit(2) }
    const r = exportLegacyPreset(dir, { force })
    out({ format: LEGACY_FORMAT, outDir: r.outDir, files: r.files, note: '仅文件格式转换，未安装到 DSH，未在 0.2.x 实测' })
  } else if (op === 'check') {
    const text = rest.join(' ')
    if (!text) { console.error('用法：pojia check <文本>'); process.exit(2) }
    out({ text, diagnosis: diagnoseKernel(text) })
  } else {
    console.error(`未知操作：${op}`)
    console.error('可用：status | diagnose | compat <版本> | adapters <status|install|uninstall> | export-agents <目录> | export-legacy <目录> | kernel | check <文本> | --version')
    process.exit(2)
  }
} catch (err) {
  console.error('pojia: ' + String(err && err.message || err))
  process.exit(1)
}
