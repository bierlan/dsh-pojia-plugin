import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const read = (p) => readFileSync(join(ROOT, p), 'utf8')
const version = JSON.parse(read('package.json')).version
let fail = 0
const check = (ok, msg) => { console.log((ok ? 'OK  ' : 'FAIL') + ' ' + msg); if (!ok) fail++ }

check(read('release-notes.md').startsWith(`# ${version}`), `release-notes.md 首行为 # ${version}`)
check(read('docs/releases/' + version + '.md').startsWith(`# ${version}`), `docs/releases/${version}.md 首行为版本号`)
check(read('README.md').length > 200, 'README.md 非空')
check(read('README.zh-CN.md').length > 200, 'README.zh-CN.md 非空')
check(read('LICENSE').length > 100, 'LICENSE 存在')
check(read('NOTICE.md').length > 50, 'NOTICE.md 存在')
check(read('AGENTS.md').length > 200, 'AGENTS.md 存在')
for (const f of ['INSTALLATION.md','compatibility.md','FAQ.md','kernel.md','ECOSYSTEM.md','ADAPTERS.md']) {
  check(read('docs/' + f).length > 200, 'docs/' + f + ' 存在')
}
const shots = JSON.parse(read('screenshots.json'))
check(shots.length >= 3, 'screenshots.json 至少 3 项')

process.exit(fail ? 1 : 0)
