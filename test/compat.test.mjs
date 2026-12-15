import test from 'node:test'
import assert from 'node:assert/strict'
import { parseVersion, compareVersions, satisfiesRange, checkCompatibility, formatCompatibility, readManifest } from '../lib/compat.js'

test('parseVersion accepts core and prerelease, rejects junk', () => {
  assert.deepEqual(parseVersion('0.3.0-rc.2'), { core: [0, 3, 0], pre: ['rc', '2'] })
  assert.deepEqual(parseVersion('v0.3.0'), { core: [0, 3, 0], pre: [] })
  assert.equal(parseVersion('not-a-version'), null)
  assert.equal(parseVersion(''), null)
})

test('SemVer prerelease order: rc.2 < rc.3 < 0.3.0', () => {
  assert.equal(compareVersions('0.2.9', '0.3.0-rc.1'), -1)
  assert.equal(compareVersions('0.3.0-rc.1', '0.3.0-rc.2'), -1)
  assert.equal(compareVersions('0.3.0-rc.2', '0.3.0-rc.3'), -1)
  assert.equal(compareVersions('0.3.0-rc.3', '0.3.0'), -1)
  assert.equal(compareVersions('0.3.0', '0.3.0-rc.10'), 1)
  assert.equal(compareVersions('0.3.0-rc.2', '0.3.0-rc.2'), 0)
})

test('satisfiesRange matches the manifest range', () => {
  const range = readManifest().engines.dsh
  assert.equal(satisfiesRange('0.3.0-rc.2', range), true)
  assert.equal(satisfiesRange('0.3.0-rc.3', range), true)
  assert.equal(satisfiesRange('0.3.1', range), true)
  assert.equal(satisfiesRange('0.3.99', range), true)
  assert.equal(satisfiesRange('0.3.0-rc.1', range), false)
  assert.equal(satisfiesRange('0.2.2', range), false)
  assert.equal(satisfiesRange('0.4.0', range), false)
  assert.equal(satisfiesRange('1.0.0', range), false)
  assert.equal(satisfiesRange('garbage', range), false)
  assert.equal(satisfiesRange('0.3.0-rc.2', ''), false)
})

test('checkCompatibility distinguishes verified, unverified, unsupported, invalid', () => {
  assert.equal(checkCompatibility('0.3.0-rc.2').compatibility, 'verified')
  assert.equal(checkCompatibility('0.3.0-rc.3').compatibility, 'unverified')
  assert.equal(checkCompatibility('0.3.0').compatibility, 'unverified')
  assert.equal(checkCompatibility('0.4.0').compatibility, 'unsupported')
  assert.equal(checkCompatibility('0.2.1-rc.2').compatibility, 'unsupported')
  assert.equal(checkCompatibility('bogus').compatibility, 'invalid-version')
})

test('only versions marked compatible in manifest are verified', () => {
  const pkg = readManifest()
  for (const [ver, status] of Object.entries(pkg.dsh.compatibility.dshReleases)) {
    const result = checkCompatibility(ver, pkg)
    if (status === 'compatible') assert.equal(result.compatibility, 'verified', ver)
    if (status === 'unknown') assert.notEqual(result.compatibility, 'verified', ver)
  }
})

test('formatCompatibility renders a report', () => {
  const text = formatCompatibility(checkCompatibility('0.3.0'))
  assert.match(text, /范围内：是/)
  assert.match(text, /范围内未实测/)
})
