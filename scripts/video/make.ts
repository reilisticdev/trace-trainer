// Makes the demo video from the live app: `pnpm video [scene ...]`. Needs playwright-cli and ffmpeg.
// Each scene is drawn frame by frame, so the result is sharp and does not depend on computer speed.
import { execFileSync, spawn } from 'node:child_process'
import { existsSync, linkSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const order = ['hook', 'title', 'trace', 'idea', 'honest', 'retest', 'offline', 'honesty', 'end']
// `pnpm video join` only joins what has been filmed already.
const wanted = process.argv.length > 2 ? process.argv.slice(2).filter((s) => s !== 'join') : order
const url = process.env.APP_URL ?? 'https://trace-trainer.vercel.app/'
const root = join(import.meta.dirname, '..', '..')
const font = (weight: number) =>
  readFileSync(join(root, `node_modules/@fontsource/atkinson-hyperlegible/files/atkinson-hyperlegible-latin-${weight}-normal.woff2`)).toString('base64')
mkdirSync(join(root, 'demo/frames'), { recursive: true })
mkdirSync(join(root, '.playwright-cli'), { recursive: true })

const cli = (args: string) =>
  new Promise<string>((done) => {
    const child = spawn(`playwright-cli ${args}`, { cwd: root, shell: true })
    let out = ''
    child.stdout.on('data', (d) => (out += d))
    child.stderr.on('data', (d) => (out += d))
    child.on('close', () => done(out))
  })

const listFile = (scene: string) => join(root, `demo/frames/${scene}.json`)

async function film(scene: string) {
  const file = `.playwright-cli/video-${scene}.generated.js`
  const code = readFileSync(join(import.meta.dirname, 'scenes.js'), 'utf8')
    .replace(/^\/\/.*\r?\n/gm, '')
    .replace('__SCENE__', scene)
    .replace('__URL__', url)
    .replace('__FONT400__', font(400))
    .replace('__FONT700__', font(700))
  writeFileSync(join(root, file), code)
  await cli(`-s=video-${scene} open about:blank`)
  const out = await cli(`-s=video-${scene} run-code --filename=${file}`)
  await cli(`-s=video-${scene} close`)
  const result = out.match(/### Result\r?\n(.*)/)?.[1]
  if (!result) throw new Error(`${scene}: ${out.slice(0, 600)}`)
  writeFileSync(listFile(scene), result)
  const frames = JSON.parse(result) as [string, number][]
  console.log(`${scene}: ${frames.length} frames, ${frames.reduce((s, f) => s + f[1], 0).toFixed(1)} s`)
}

const queue = [...wanted]
await Promise.all([1, 2, 3, 4].map(async () => {
  for (let scene = queue.shift(); scene; scene = queue.shift()) await film(scene)
}))

if (order.every((scene) => existsSync(listFile(scene)))) {
  const frames = order.flatMap((scene) => JSON.parse(readFileSync(listFile(scene), 'utf8')) as [string, number][])
  // One numbered link for every thirtieth of a second, so timing is exact.
  const strip = join(root, 'demo/strip')
  rmSync(strip, { recursive: true, force: true })
  mkdirSync(strip)
  let n = 0
  for (const [file, seconds] of frames)
    for (let i = 0; i < Math.max(1, Math.round(seconds * 30)); i++)
      linkSync(join(root, 'demo/frames', file), join(strip, `${String(n++).padStart(5, '0')}.jpg`))
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', '30', '-i', 'demo/strip/%05d.jpg',
    '-vf', 'format=yuv420p', '-c:v', 'libx264', '-preset', 'slow', '-crf', '17', '-movflags', '+faststart', 'demo/trace-trainer-demo.mp4'], { cwd: root, stdio: 'inherit' })
  console.log('demo/trace-trainer-demo.mp4')
}
