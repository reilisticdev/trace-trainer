// Runs tests/e2e/live.js against a deployment, phone and desktop side by side: `pnpm test:live [url]`.
// Needs playwright-cli.
import { spawn } from 'node:child_process'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const url = process.argv[2] ?? 'https://trace-trainer.vercel.app/'
const root = join(import.meta.dirname, '..')
const read = (file: string) => readFileSync(join(root, file), 'utf8')
mkdirSync(join(root, '.playwright-cli'), { recursive: true })

const cli = (args: string) =>
  new Promise<string>((done) => {
    const child = spawn(`playwright-cli ${args}`, { cwd: root, shell: true })
    let out = ''
    child.stdout.on('data', (d) => (out += d))
    child.stderr.on('data', (d) => (out += d))
    child.on('close', () => done(out))
  })

const results = await Promise.all(
  ['mobile', 'desktop'].map(async (view) => {
    const file = `.playwright-cli/live-${view}.generated.js`
    const code = read('tests/e2e/live.js')
      .replace(/^\/\/.*\r?\n/gm, '')
      .replace('__URL__', url)
      .replace('__VIEW__', view)
      .replace('__SNIPPETS__', () => JSON.stringify(JSON.parse(read('src/data/snippets.json'))))
    writeFileSync(join(root, file), code)
    await cli(`-s=live-${view} open about:blank`)
    const out = await cli(`-s=live-${view} run-code --filename=${file}`)
    await cli(`-s=live-${view} close`)
    const result = out.match(/### Result\r?\n(.*)/)?.[1]
    const ok = result?.startsWith('{"ok":true') ?? false
    console.log(`${ok ? 'pass' : 'FAIL'} ${view}: ${result ?? out.slice(0, 600)}`)
    return ok
  }),
)
process.exitCode = results.every(Boolean) ? 0 : 1
