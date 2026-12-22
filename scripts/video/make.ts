// Makes the demo video from the real app: `pnpm video [scene ...]`. Needs playwright-cli, ffmpeg and a voice.
// Each scene is drawn frame by frame and timed to its spoken lines, so the result does not depend on computer speed.
// VOICE_HOME is a folder with venv/ (requirements.txt) and models/ for say.py (Kokoro, runs offline).
// APP_URL is the app to film, for example a local `pnpm preview`.
import { execFileSync, spawn } from 'node:child_process'
import { existsSync, linkSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const order = ['split', 'title', 'exam', 'trace', 'watch', 'retest', 'honest', 'offline', 'teachers', 'checked', 'end']
// `pnpm video join` only joins what has been filmed already.
const wanted = process.argv.length > 2 ? process.argv.slice(2).filter((s) => s !== 'join') : order
const url = process.env.APP_URL ?? ''
if (!url) throw new Error('Set APP_URL, so that every scene shows the same version of the app')
const root = join(import.meta.dirname, '..', '..')
const home = process.env.VOICE_HOME ?? ''
const rate = 48000
const run = (program: string, args: string[]) => execFileSync(program, args, { cwd: root, stdio: ['ignore', 'pipe', 'inherit'], maxBuffer: 2 ** 30 })
const font = (weight: number) =>
  readFileSync(join(root, `node_modules/@fontsource/atkinson-hyperlegible/files/atkinson-hyperlegible-latin-${weight}-normal.woff2`)).toString('base64')
mkdirSync(join(root, 'demo/frames'), { recursive: true })
mkdirSync(join(root, '.playwright-cli'), { recursive: true })

// Unchanged lines are not spoken again.
if (home)
  console.log(String(run(join(home, 'venv/Scripts/python.exe'), ['scripts/video/say.py', 'scripts/video/lines.json', 'demo/voice', '--respell', 'scripts/video/respell.json'])).trim())
const spoken = JSON.parse(readFileSync(join(root, 'demo/voice/durations.json'), 'utf8')) as { id: string; file: string; text: string; total_s: number }[]
const voice = Object.fromEntries(spoken.map((l) => [l.id, { text: l.text, seconds: l.total_s }]))

const cli = (args: string) =>
  new Promise<string>((done) => {
    const child = spawn(`playwright-cli ${args}`, { cwd: root, shell: true })
    let out = ''
    child.stdout.on('data', (d) => (out += d))
    child.stderr.on('data', (d) => (out += d))
    child.on('close', () => done(out))
  })

interface Film {
  /** Each picture, and how many thirtieths of a second it stays. */
  list: [string, number][]
  /** Sounds and spoken lines, in seconds from the start of the scene. */
  cues: [string, number][]
  seconds: number
}
const filmFile = (scene: string) => join(root, `demo/frames/${scene}.json`)

async function film(scene: string) {
  const file = `.playwright-cli/video-${scene}.generated.js`
  const code = readFileSync(join(import.meta.dirname, 'scenes.js'), 'utf8')
    .replace(/^\/\/.*\r?\n/gm, '')
    .replace('__SCENE__', scene)
    .replace('__URL__', url)
    .replace('__VOICE__', () => JSON.stringify(voice))
    .replace('__FONT400__', font(400))
    .replace('__FONT700__', font(700))
  writeFileSync(join(root, file), code)
  await cli(`-s=video-${scene} open about:blank`)
  const out = await cli(`-s=video-${scene} run-code --filename=${file}`)
  await cli(`-s=video-${scene} close`)
  const result = out.match(/### Result\r?\n(.*)/)?.[1]
  if (!result) throw new Error(`${scene}: ${out.slice(0, 600)}`)
  writeFileSync(filmFile(scene), result)
  console.log(`${scene}: ${(JSON.parse(result) as Film).seconds.toFixed(1)} s`)
}

const queue = [...wanted]
await Promise.all([1, 2, 3, 4].map(async () => {
  for (let scene = queue.shift(); scene; scene = queue.shift()) await film(scene)
}))

if (order.every((scene) => existsSync(filmFile(scene)))) {
  const films = order.map((scene) => JSON.parse(readFileSync(filmFile(scene), 'utf8')) as Film)
  // One numbered link for every thirtieth of a second, so pictures and sound cannot drift apart.
  const strip = join(root, 'demo/strip')
  rmSync(strip, { recursive: true, force: true })
  mkdirSync(strip)
  const cues: [string, number][] = []
  let n = 0
  for (const { list, cues: own } of films) {
    cues.push(...own.map(([id, t]) => [id, t + n / 30] as [string, number]))
    for (const [file, frames] of list)
      for (let i = 0; i < frames; i++) linkSync(join(root, 'demo/frames', file), join(strip, `${String(n++).padStart(5, '0')}.jpg`))
  }

  // Mix: the voice at full level, the small sounds well under it.
  const clips = new Map<string, Float32Array>()
  const clip = (id: string) => {
    if (!clips.has(id)) {
      const line = spoken.find((l) => l.id === id)
      const raw = run('ffmpeg', ['-loglevel', 'error', '-i', line ? `demo/voice/${line.file}` : `scripts/video/sounds/${id}.wav`, '-f', 'f32le', '-ac', '1', '-ar', String(rate), '-'])
      clips.set(id, new Float32Array(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength)))
    }
    return clips.get(id)!
  }
  const mix = new Float32Array(Math.ceil((n / 30) * rate))
  for (const [id, t] of cues) {
    const level = id in voice ? 1 : 0.5
    const from = Math.round(t * rate)
    clip(id).forEach((x, i) => { if (from + i < mix.length) mix[from + i] += x * level })
  }
  writeFileSync(join(root, 'demo/mix.f32'), Buffer.from(mix.buffer))

  const stamp = (t: number) => new Date(Math.round(t * 1000)).toISOString().slice(11, 23).replace('.', ',')
  const lines = cues.filter(([id]) => id in voice)
  writeFileSync(join(root, 'docs/video.srt'), lines.map(([id, t], i) => `${i + 1}\n${stamp(t)} --> ${stamp(Math.min(t + voice[id].seconds + 0.3, lines[i + 1]?.[1] ?? n / 30))}\n${voice[id].text}\n`).join('\n'))

  // Two passes, so the loudness is set once for the whole film and never pumps.
  const source = ['-f', 'f32le', '-ar', String(rate), '-ac', '1', '-i', 'demo/mix.f32']
  const shape = 'highpass=f=70,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=160,loudnorm=I=-16:TP=-1.5:LRA=11'
  const probe = spawn('ffmpeg', ['-hide_banner', ...source, '-af', `${shape}:print_format=json`, '-f', 'null', '-'], { cwd: root })
  let report = ''
  probe.stderr.on('data', (d) => (report += d))
  await new Promise((done) => probe.on('close', done))
  const m = JSON.parse(report.slice(report.lastIndexOf('{'), report.lastIndexOf('}') + 1)) as Record<string, string>
  run('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', '30', '-i', 'demo/strip/%05d.jpg', ...source,
    '-af', `${shape}:linear=true:measured_I=${m.input_i}:measured_TP=${m.input_tp}:measured_LRA=${m.input_lra}:measured_thresh=${m.input_thresh}:offset=${m.target_offset},aresample=48000`,
    '-vf', 'format=yuv420p', '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-c:a', 'aac', '-b:a', '192k', '-ac', '2', '-shortest', '-movflags', '+faststart', 'demo/trace-trainer-demo.mp4'])
  console.log(`demo/trace-trainer-demo.mp4: ${(n / 30).toFixed(1)} s, ${lines.length} spoken lines`)
}
