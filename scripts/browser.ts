// Runs the local browser checks side by side: `pnpm test:browser [name ...]`.
// Needs playwright-cli. Starts and stops its own servers.
import { spawn, spawnSync, type ChildProcess } from 'node:child_process'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'

const all = ['layout', 'double-tap', 'a11y', 'phone-flow', 'persona-flow', 'offline-retest', 'answer-panel', 'split-run', 'ideas']
const names = process.argv.length > 2 ? process.argv.slice(2) : all
const root = join(import.meta.dirname, '..')
const vite = join(dirname(createRequire(import.meta.url).resolve('vite/package.json')), 'bin', 'vite.js')
mkdirSync(join(root, '.playwright-cli'), { recursive: true })

const cli = (args: string) =>
  new Promise<string>((done) => {
    const child = spawn(`playwright-cli ${args}`, { cwd: root, shell: true })
    let out = ''
    child.stdout.on('data', (d) => (out += d))
    child.stderr.on('data', (d) => (out += d))
    child.on('close', () => done(out))
  })

async function serve(args: string[], url: string): Promise<ChildProcess> {
  const child = spawn(process.execPath, [vite, ...args, '--strictPort'], { cwd: root, stdio: 'ignore' })
  for (let i = 0; i < 60; i++) {
    if (child.exitCode !== null) break
    if (await fetch(url).then((r) => r.ok, () => false)) return child
    await new Promise((r) => setTimeout(r, 500))
  }
  child.kill()
  throw new Error(`No server at ${url}. Is the port in use?`)
}

async function run(name: string): Promise<boolean> {
  const session = `-s=check-${name}`
  const file = `.playwright-cli/${name}.generated.js`
  writeFileSync(join(root, file), readFileSync(join(root, `tests/e2e/${name}.js`), 'utf8').replace(/^\/\/.*\r?\n/gm, ''))
  await cli(`${session} open about:blank`)
  const out = await cli(`${session} run-code --filename=${file}`)
  await cli(`${session} close`)
  const result = out.match(/### Result\r?\n(.*)/)?.[1]
  const ok = result?.startsWith('{"ok":true') ?? false
  console.log(`${ok ? 'pass' : 'FAIL'} ${name}: ${result ?? out.slice(0, 400)}`)
  return ok
}

const servers: ChildProcess[] = []
try {
  servers.push(await serve(['--port', '5173'], 'http://localhost:5173/'))
  if (names.includes('offline-retest')) {
    const built = spawnSync(process.execPath, [vite, 'build', '--logLevel', 'error'], { cwd: root, stdio: 'inherit' })
    if (built.status !== 0) throw new Error('Build failed')
    servers.push(await serve(['preview', '--port', '4173'], 'http://localhost:4173/'))
  }
  const queue = [...names]
  const results: boolean[] = []
  // Three at a time keeps a laptop responsive and the timings honest.
  await Promise.all([1, 2, 3].map(async () => {
    for (let name = queue.shift(); name; name = queue.shift()) results.push(await run(name))
  }))
  process.exitCode = results.every(Boolean) ? 0 : 1
} finally {
  for (const server of servers) server.kill()
}
