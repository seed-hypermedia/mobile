#!/usr/bin/env bun
// Runs the story scripts in stories/ on an iOS simulator and records each one.
//
//   bun tools/stories/run.mjs --sim <udid> [--out <dir>] [--only <substring>] [--no-build] [--pace <ms>]
//
// For each story: a fresh app storage, the simulator screen recorded with `simctl io recordVideo`, the story's steps
// driven through Exact's agent with UIKit's own timing and bars, then one small MP4 with each step's caption burned in,
// a poster JPEG, and a result. Writes <out>/<ID>.mp4, <out>/<ID>.jpg and <out>/results.json. Exit 1 when a story fails.
// Needs Xcode, ffmpeg, and Exact at ../exact (or EXACT2). The fixture server (tools/test-server) is started here.
import {spawn, spawnSync} from 'node:child_process'
import {existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync} from 'node:fs'
import {join, relative, resolve} from 'node:path'
import {driver} from '../../stories/lib.mjs'

const app = resolve(import.meta.dirname, '../..')
const args = process.argv.slice(2)
const opt = (name, fallback) => (args.includes(name) ? args[args.indexOf(name) + 1] : fallback)
const sim = opt('--sim', process.env.EXACT_SIM)
if (!sim) throw new Error('--sim <udid> (or EXACT_SIM): a simulator this run may own')
const out = resolve(opt('--out', join(app, 'target/stories')))
const only = opt('--only', '')
const pace = Number(opt('--pace', 900))
process.env.EXACT_SIM = sim
process.env.EXACT_APP_DIR = app
const exact = resolve(app, process.env.EXACT2 ?? '../exact')
const {open, textOf} = await import(resolve(exact, 'scripts/agent.mjs'))
mkdirSync(out, {recursive: true})

const sh = (cmd, cmdArgs, opts = {}) => {
  const r = spawnSync(cmd, cmdArgs, {encoding: 'utf8', ...opts})
  if (r.status !== 0) throw new Error(`${cmd} ${cmdArgs.join(' ')}: ${(r.stderr || r.stdout || '').slice(-800)}`)
  return (r.stdout || '').trim()
}
const commit = sh('git', ['-C', app, 'rev-parse', 'HEAD'])
// An ffmpeg with drawtext (libfreetype): Homebrew's ffmpeg-full, or FFMPEG.
const ffmpeg = process.env.FFMPEG ?? (existsSync('/opt/homebrew/opt/ffmpeg-full/bin/ffmpeg') ? '/opt/homebrew/opt/ffmpeg-full/bin/ffmpeg' : 'ffmpeg')

if (!args.includes('--no-build')) {
  console.log('building the app for the simulator')
  sh('bun', ['exact.mjs', 'ios', '--sim', sim], {cwd: app, stdio: ['ignore', 'ignore', 'pipe']})
}

// The fixture server: mock activity, vault and agents, and a read-only proxy to hyper.media (tools/test-server). Its
// ports are shared with every Exact test on this machine: wait (up to 20 minutes) until another run lets them go.
const portBusy = (port) => spawnSync('lsof', ['-nP', `-iTCP:${port}`, '-sTCP:LISTEN'], {encoding: 'utf8'}).stdout.trim() !== ''
for (let waited = 0; [4790, 3058].some(portBusy); waited += 10) {
  if (waited >= 1200) throw new Error('ports 4790/3058 stayed busy for 20 minutes (another Exact test run holds them)')
  if (waited % 60 === 0) console.log('waiting for ports 4790/3058 to be free')
  await new Promise((r) => setTimeout(r, 10_000))
}
const fixtures = spawn('bun', ['tools/test-server/index.ts'], {cwd: app, stdio: 'ignore'})
await new Promise((r) => setTimeout(r, 1500))

function storyFiles(dir) {
  const found = []
  for (const name of readdirSync(dir)) {
    const path = join(dir, name)
    if (statSync(path).isDirectory()) found.push(...storyFiles(path))
    else if (name.endsWith('.story.mjs')) found.push(path)
  }
  return found.sort()
}

/** Burns one caption per step into the recording, shrinks it, and takes a poster from the last step. */
function encode(raw, story, steps, status, mp4, jpg) {
  const esc = (s) => s.replace(/\\/g, '\\\\').replace(/'/g, '’').replace(/:/g, '\\:').replace(/%/g, '\\%')
  const head = `${story.id} · ${story.title}`
  const filters = [
    'fps=12',
    'scale=360:-2',
    // A band for the captions at the top, where the status bar is.
    "drawbox=x=0:y=0:w=iw:h=74:color=black@0.72:t=fill",
    `drawtext=text='${esc(head)}':x=10:y=8:fontsize=13:fontcolor=white@0.85`,
    ...steps.flatMap((s, i) => {
      const words = `${s.n}. ${s.caption}${s.error ? '  ✗' : ''}`.split(' ')
      const lines = ['']
      for (const w of words) {
        if ((lines.at(-1) + ' ' + w).trim().length > 40 && lines.length < 2) lines.push(w)
        else lines[lines.length - 1] = (lines.at(-1) + ' ' + w).trim()
      }
      const from = (s.start / 1000).toFixed(2)
      const to = (((steps[i + 1]?.start ?? s.end ?? s.start + 2000) / 1000) + (steps[i + 1] ? 0 : 2)).toFixed(2)
      const color = s.error ? '0xff6b6b' : s.pending ? '0xd29922' : 'white'
      return lines.map((line, j) => `drawtext=text='${esc(line)}':x=10:y=${28 + j * 20}:fontsize=15:fontcolor=${color}:enable='between(t,${from},${to})'`)
    }),
    `drawtext=text='${status === 'pass' ? 'PASS' : 'FAIL'}':x=w-tw-10:y=8:fontsize=13:fontcolor=${status === 'pass' ? '0x7ee787' : '0xff6b6b'}`,
  ]
  sh(ffmpeg, ['-y', '-loglevel', 'error', '-i', raw, '-vf', filters.join(','), '-an', '-c:v', 'libx264', '-preset', 'slow', '-crf', '34', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', mp4])
  sh(ffmpeg, ['-y', '-loglevel', 'error', '-sseof', '-0.4', '-i', mp4, '-frames:v', '1', '-q:v', '5', jpg])
}

const results = []
let failed = 0
try {
  for (const file of storyFiles(join(app, 'stories'))) {
    const story = (await import(file)).default
    if (only && !file.includes(only) && story.id !== only) continue
    const raw = join(out, `${story.id}.raw.mov`)
    rmSync(raw, {force: true})
    console.log(`▶ ${story.id} ${story.title}`)
    const recorder = spawn('xcrun', ['simctl', 'io', sim, 'recordVideo', '--codec=h264', '--force', raw], {stdio: ['ignore', 'pipe', 'pipe']})
    // Captions are timed from the first recorded frame, which simctl announces on stderr.
    const clockStart = await new Promise((r) => {
      const started = (chunk) => /Recording started/i.test(String(chunk)) && r(Date.now())
      recorder.stderr.on('data', started)
      recorder.stdout.on('data', started)
      setTimeout(() => r(Date.now()), 5000)
    })
    let session, steps = [], error = null
    try {
      session = await open({
        host: 'ios',
        app,
        storage: `story-${story.id}`,
        // The real time: signed requests (agents, notify) check timestamps, and "Today" should mean today.
        env: {EXACT_AGENT_STORAGE_FRESH: '1', EXACT_AGENT_EPOCH: 'now', ...(story.env ?? {})},
        timing: 'platform',
        chrome: 'platform',
        ...(story.url ? {url: story.url} : {}),
      })
      const stepDir = join(out, story.id)
      rmSync(stepDir, {recursive: true, force: true})
      mkdirSync(stepDir, {recursive: true})
      // A screenshot of the device at the end of each step, small enough to publish: steps/<ID>/<n>.jpg.
      const snap = async (n) => {
        const png = join(stepDir, `${n}.png`), jpg = join(stepDir, `${n}.jpg`)
        sh('xcrun', ['simctl', 'io', sim, 'screenshot', png])
        sh('sips', ['-Z', '900', '-s', 'format', 'jpeg', '-s', 'formatOptions', '70', png, '--out', jpg])
        rmSync(png, {force: true})
        return `${story.id}/${n}.jpg`
      }
      const d = driver(session, {textOf, clockStart, pace, snap})
      steps = d.steps
      await session.clock('settle')
      await story.run(d.t)
    } catch (e) {
      error = String(e?.message ?? e).slice(0, 800)
    } finally {
      await new Promise((r) => setTimeout(r, 800))
      recorder.kill('SIGINT')
      await new Promise((r) => recorder.on('exit', r))
      try {
        await session?.close()
      } catch {}
    }
    const status = error ? 'fail' : 'pass'
    if (error) failed++
    const mp4 = join(out, `${story.id}.mp4`), jpg = join(out, `${story.id}.jpg`)
    try {
      encode(raw, story, steps, status, mp4, jpg)
      rmSync(raw, {force: true})
    } catch (e) {
      error ??= `recording: ${e.message}`
    }
    const result = {
      id: story.id,
      title: story.title,
      story: story.story,
      script: relative(app, file),
      status,
      error,
      steps: steps.map(({n, caption, ok, error: stepError, start, end, pending, shot, texts}) => ({n, caption, ok, error: stepError, start, end, pending, shot, texts})),
      commit,
      date: new Date().toISOString(),
      video: existsSync(mp4) ? `${story.id}.mp4` : null,
      poster: existsSync(jpg) ? `${story.id}.jpg` : null,
      bytes: existsSync(mp4) ? statSync(mp4).size : 0,
    }
    results.push(result)
    console.log(`${status === 'pass' ? '✓' : '✗'} ${story.id} ${status}${error ? `: ${error}` : ''} (${Math.round(result.bytes / 1024)} KB)`)
  }
} finally {
  fixtures.kill()
}
// A partial run (--only) keeps the other stories' last results.
const previous = only && existsSync(join(out, 'results.json')) ? JSON.parse(readFileSync(join(out, 'results.json'), 'utf8')).results : []
const merged = [...previous.filter((p) => !results.some((r) => r.id === p.id)), ...results].sort((a, b) => a.id.localeCompare(b.id))
writeFileSync(join(out, 'results.json'), JSON.stringify({commit, date: new Date().toISOString(), results: merged}, null, 2) + '\n')
console.log(`${results.length - failed} passed, ${failed} failed`)
process.exit(failed ? 1 : 0)
