/**
 * Dependency-free DSH version compatibility helpers.
 * Supports the simple comparator ranges used in package.json engines.dsh:
 *   >=0.3.0-rc.2 <0.4.0
 * SemVer prerelease ordering follows semver.org section 11 for the common
 * numeric / alphanumeric identifier forms.
 */
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')

export function parseVersion(input) {
  const raw = String(input ?? '').trim().replace(/^v/i, '').split('+', 1)[0]
  const m = /^(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z.-]+))?$/.exec(raw)
  if (!m) return null
  return {
    core: [Number(m[1]), Number(m[2]), Number(m[3])],
    pre: m[4] ? m[4].split('.') : [],
  }
}

function comparePre(a, b) {
  if (!a.length && !b.length) return 0
  if (!a.length) return 1      // release > prerelease
  if (!b.length) return -1
  const n = Math.max(a.length, b.length)
  for (let i = 0; i < n; i++) {
    if (i >= a.length) return -1
    if (i >= b.length) return 1
    const x = a[i], y = b[i]
    const xn = /^\d+$/.test(x), yn = /^\d+$/.test(y)
    if (xn && yn) {
      const d = Number(x) - Number(y)
      if (d !== 0) return d < 0 ? -1 : 1
    } else if (xn && !yn) return -1
    else if (!xn && yn) return 1
    else if (x !== y) return x < y ? -1 : 1
  }
  return 0
}

export function compareVersions(a, b) {
  const pa = typeof a === 'string' ? parseVersion(a) : a
  const pb = typeof b === 'string' ? parseVersion(b) : b
  if (!pa || !pb) throw new Error('Invalid version')
  for (let i = 0; i < 3; i++) {
    if (pa.core[i] !== pb.core[i]) return pa.core[i] < pb.core[i] ? -1 : 1
  }
  return comparePre(pa.pre, pb.pre)
}

export function satisfiesRange(version, range) {
  const v = parseVersion(version)
  if (!v) return false
  const parts = String(range ?? '').trim().split(/\s+/).filter(Boolean)
  if (!parts.length) return false
  const comparators = []
  for (const part of parts) {
    const m = /^(>=|<=|>|<|=)?(.+)$/.exec(part)
    if (!m) return false
    const op = m[1] || '='
    const target = parseVersion(m[2])
    if (!target) return false
    comparators.push({ op, target })
  }
  return comparators.every(({ op, target }) => {
    const c = compareVersions(v, target)
    if (op === '>=') return c >= 0
    if (op === '>') return c > 0
    if (op === '<=') return c <= 0
    if (op === '<') return c < 0
    return c === 0
  })
}

export function readManifest() {
  return JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8'))
}

/**
 * @returns {{
 *   version: string,
 *   valid: boolean,
 *   range: string,
 *   inRange: boolean,
 *   compatibility: 'verified'|'unverified'|'unsupported'|'invalid-version',
 *   evidence: string
 * }}
 */
export function checkCompatibility(version, pkg = readManifest()) {
  const range = pkg?.engines?.dsh ?? ''
  const map = pkg?.dsh?.compatibility?.dshReleases ?? {}
  const parsed = parseVersion(version)
  if (!parsed) {
    return { version: String(version ?? ''), valid: false, range, inRange: false, compatibility: 'invalid-version', evidence: '无法解析版本号' }
  }
  const inRange = satisfiesRange(version, range)
  if (!inRange) {
    return { version, valid: true, range, inRange: false, compatibility: 'unsupported', evidence: '超出 engines.dsh 声明的范围' }
  }
  const declared = map[version]
  if (declared === 'compatible') {
    return { version, valid: true, range, inRange: true, compatibility: 'verified', evidence: '版本矩阵标记为 compatible' }
  }
  return { version, valid: true, range, inRange: true, compatibility: 'unverified', evidence: '在依赖范围内但该版本未实测' }
}

export function formatCompatibility(result) {
  const label = {
    verified: '已验证（本仓库矩阵标记 compatible）',
    unverified: '范围内未实测（不等于已验证）',
    unsupported: '不在 engines.dsh 范围内，安装会被拒绝',
    'invalid-version': '版本号无法解析',
  }[result.compatibility] || result.compatibility
  return [
    `DSH 版本：${result.version || '(空)'}`,
    `声明范围：${result.range}`,
    `范围内：${result.inRange ? '是' : '否'}`,
    `结论：${label}`,
    `依据：${result.evidence}`,
  ].join('\n')
}
