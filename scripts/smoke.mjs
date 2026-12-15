import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const pkg = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8'))
const required = ['lib/index.js', 'lib/diagnose.js', 'lib/compat.js', 'lib/legacy-export.js', 'lib/agents-export.js', 'lib/adapters.js', 'bin/pojia.js', 'cordis.patch.yml', 'icon.svg', 'locale/zh.json', 'locale/en.json', 'AGENTS.md', 'screenshots.json', 'scripts/install.sh', 'scripts/install.ps1', 'docs/INSTALLATION.md', 'docs/FAQ.md']
let fail = 0
for (const f of required) {
  try { readFileSync(join(ROOT, f)); console.log('OK   ' + f) }
  catch { console.log('FAIL missing ' + f); fail++ }
}
console.log('version=' + pkg.version + ' bin=' + Object.keys(pkg.bin).join(','))
process.exit(fail ? 1 : 0)
