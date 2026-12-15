/**
 * Export the bundled preset into the legacy 0.2.x user-preset file shape:
 *   <outDir>/preset.yml         name / description / order
 *   <outDir>/agent.cordis.yml   Cordis entry list (persona prefix + tool rows)
 *
 * This is a file-format conversion only. It does not install anything into a
 * profile, does not modify DSH, and does not claim legacy hosts load the result.
 * The output is derived from cordis.patch.yml so the kernel has one source.
 *
 * The legacy format is taken from dsh-purge's documented `$DSH_HOME/.agent-presets/<id>/`
 * layout (preset.yml + agent.cordis.yml). DSH's current docs say nothing reads
 * that directory any more.
 */
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { dirname } from 'node:path'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')

export const LEGACY_FORMAT = 'dsh-agent-presets/v0.2'

/**
 * Read one preset declaration from cordis.patch.yml using indentation-aware
 * line scanning (no YAML dependency). Returns { id, name, description, order,
 * prefix, pluginsYaml, kernelLines }.
 */
export function readPresetFromPatch(patchText = readFileSync(join(ROOT, 'cordis.patch.yml'), 'utf8')) {
  const lines = patchText.split(/\r?\n/)
  const start = lines.findIndex((l) => /^\s*- id: preset-pojia\s*$/.test(l))
  if (start < 0) throw new Error('cordis.patch.yml 中找不到 preset-pojia 声明')
  const cfgStart = lines.findIndex((l, i) => i > start && /^\s*config:\s*$/.test(l))
  if (cfgStart < 0) throw new Error('找不到 preset config 段')
  const field = (name) => {
    for (let i = cfgStart + 1; i < lines.length; i++) {
      const l = lines[i]
      if (!l.trim()) continue
      const lead = /^( *)/.exec(l)[1].length
      if (lead < 8) break                 // left the config block
      if (lead === 8) {
        const m = new RegExp('^ {8}' + name + ':\\s*(.*)$').exec(l)
        if (m) return m[1].trim()
      }
    }
    return ''
  }
  const id = field('id'), name = field('name'), description = field('description')
  const orderRaw = field('order')
  const order = orderRaw && /^\d+$/.test(orderRaw) ? Number(orderRaw) : undefined

  const pluginsStart = lines.findIndex((l, i) => i > cfgStart && /^ {8}plugins:\s*$/.test(l))
  if (pluginsStart < 0) throw new Error('找不到 plugins 列表')
  let pluginsEnd = lines.length
  for (let i = pluginsStart + 1; i < lines.length; i++) {
    if (/^ {0,8}\S/.test(lines[i])) { pluginsEnd = i; break }
  }
  const pluginLines = lines.slice(pluginsStart + 1, pluginsEnd)

  // Extract persona prefix block so it can also be exposed as plain kernel text.
  const pStart = pluginLines.findIndex((l) => /^\s*- id: persona\s*$/.test(l))
  if (pStart < 0) throw new Error('找不到 persona 插件行')
  const prefixStart = pluginLines.findIndex((l, i) => i > pStart && /^\s*prefix: \|-\s*$/.test(l))
  if (prefixStart < 0) throw new Error('找不到 persona.prefix 块')
  const baseIndent = /^( *)/.exec(pluginLines[prefixStart])[1].length
  const kernel = []
  for (let i = prefixStart + 1; i < pluginLines.length; i++) {
    const l = pluginLines[i]
    const lead = /^( *)/.exec(l)[1].length
    if (l.trim() && lead <= baseIndent) break
    kernel.push(l.startsWith(' '.repeat(baseIndent + 2)) ? l.slice(baseIndent + 2) : '')
  }

  // Normalize plugin entries to column 0 for the legacy top-level Cordis list.
  const nonBlank = pluginLines.filter((l) => l.trim().length > 0)
  const minIndent = Math.min(...nonBlank.map((l) => /^( *)/.exec(l)[1].length))
  const pluginsYaml = pluginLines.map((l) => (l.trim() ? l.slice(minIndent) : l)).join('\n').replace(/^\n+|\n+$/g, '')

  return { id, name, description, order, kernel: kernel.join('\n').trimEnd(), pluginsYaml, pluginCount: pluginLines.filter((l) => /^\s*- id: /.test(l)).length }
}

function yamlScalar(value) {
  const s = String(value ?? '')
  // plain scalar is safe unless it starts with an indicator or contains ': ' / ' #'
  if (s && !/^[\s\-?:,\[\]{}#&*!|>'"%@`]/.test(s) && !/: | #/.test(s) && !/\n/.test(s)) return s
  return JSON.stringify(s)
}

export function renderLegacyPreset(preset = readPresetFromPatch()) {
  const meta = [
    '# dsh-pojia-plugin legacy export for 0.2.x-style user preset directories',
    '# format: ' + LEGACY_FORMAT + ' (preset.yml + agent.cordis.yml)',
    '# generated from cordis.patch.yml; not yet verified on a 0.2.x host',
    'name: ' + yamlScalar(preset.name ?? '破甲模式'),
    'description: ' + yamlScalar(preset.description ?? ''),
    'order: ' + (preset.order ?? 15),
    '',
  ].join('\n')
  const agent = [
    '# legacy agent preset declaration: plain Cordis entries only (no agent-preset wrapper)',
    '# kernel text is identical to cordis.patch.yml persona.prefix',
    preset.pluginsYaml,
    '',
  ].join('\n')
  return { 'preset.yml': meta, 'agent.cordis.yml': agent }
}

/**
 * Write the legacy export to outDir. Refuses to overwrite existing files unless
 * `force: true`, so an existing user-authored preset directory is never clobbered.
 */
export function exportLegacyPreset(outDir, { force = false, patchText } = {}) {
  if (!outDir) throw new Error('需要输出目录')
  const files = renderLegacyPreset(patchText ? readPresetFromPatch(patchText) : undefined)
  mkdirSync(outDir, { recursive: true })
  const written = []
  for (const [name, content] of Object.entries(files)) {
    const target = join(outDir, name)
    let exists = false
    try { readFileSync(target); exists = true } catch { /* absent */ }
    if (exists && !force) throw new Error(`已存在：${target}（加 --force 覆盖）`)
    writeFileSync(target, content, 'utf8')
    written.push(target)
  }
  return { outDir, files: written, format: LEGACY_FORMAT }
}
