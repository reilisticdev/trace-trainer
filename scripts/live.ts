// Runs tests/e2e/live.js against a deployment with playwright-cli: `pnpm test:live [url]`.
import { execFileSync } from 'node:child_process'
import { readFileSync, writeFileSync } from 'node:fs'

const url = process.argv[2] ?? 'https://trace-trainer.vercel.app/'
const snippets = readFileSync(new URL('../src/data/snippets.json', import.meta.url), 'utf8')
const code = readFileSync(new URL('../tests/e2e/live.js', import.meta.url), 'utf8')
  .replace(/^\/\/.*\n/, '')
  .replace('__URL__', url)
  .replace('__SNIPPETS__', () => JSON.stringify(JSON.parse(snippets)))
writeFileSync(new URL('../.playwright-cli/live.generated.js', import.meta.url), code)
execFileSync('bash', ['-c', 'playwright-cli open about:blank >/dev/null && playwright-cli run-code --filename=.playwright-cli/live.generated.js; playwright-cli close >/dev/null'], { stdio: 'inherit' })
