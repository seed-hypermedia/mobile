#!/usr/bin/env bun
// Runs `bun exact.mjs test …` on fixture ports of its own, so several Contract test runs (web or a simulator each) can
// run on one machine at once.
//
//   EXACT_FIXTURE_PORT_BASE=4800 bun tools/test-ports.mjs ios --sim <udid> read.test.contract …
//
// The fixtures have four fixed ports: the combined test server (4790), READ15's two sites (4791, 4792) and the mock
// agents server (3068). A run takes four consecutive ports from a base: EXACT_FIXTURE_PORT_BASE, else a free block this
// script finds. The app is built with that run's origins (app.ts's SEED_TEST_SERVER and SEED_AGENTS_MOCK settings), the
// test server listens there (Exact passes it PORT and the settings), and the named test files are copied to
// .exact/fixture-ports/<base>/ with their loopback URLs moved to the same ports. Base 4790 is the fixed ports: the files
// run as written. Everything else on the command line passes through unchanged.
//
// Two runs in one checkout would share its build output (target/), so give each concurrent run its own clone.
import {spawnSync} from 'node:child_process'
import {mkdirSync, readFileSync, writeFileSync} from 'node:fs'
import {createServer} from 'node:net'
import {dirname, relative, resolve} from 'node:path'

const app = resolve(import.meta.dir, '..')
/** The fixtures' fixed ports, in the order a run's block assigns them: base, base + 1, base + 2, base + 3. */
export const FIXED_PORTS = [4790, 4791, 4792, 3068]

/** Whether nothing listens on 127.0.0.1:`port`. */
const free = (port) =>
  new Promise((done) => {
    const server = createServer()
    server.once('error', () => done(false))
    server.listen(port, '127.0.0.1', () => server.close(() => done(true)))
  })

/** The first base from `start`, in steps of ten, whose four ports are all free. */
async function freeBase(start = 4800) {
  for (let base = start; base < 4800 + 1000; base += 10) {
    const ports = [0, 1, 2, 3].map((i) => base + i)
    if ((await Promise.all(ports.map(free))).every(Boolean)) return base
  }
  throw new Error('test-ports: no free block of four ports in 4800–5799')
}

/** `text` with every loopback URL on a fixed fixture port moved to the run's block at `base`. */
export function movePorts(text, base) {
  // The port follows a colon, or its percent-encoding inside an encoded route (`/d/http%3A%2F%2Flocalhost%3A4790…`).
  return text.replace(/((?:127\.0\.0\.1|localhost|\[::1\])(?::|%3A))(4790|4791|4792|3068)\b/gi, (_, host, port) =>
    `${host}${base + FIXED_PORTS.indexOf(Number(port))}`,
  )
}

if (import.meta.main) {
  const said = process.env.EXACT_FIXTURE_PORT_BASE
  const base = said ? Number(said) : await freeBase()
  if (!Number.isInteger(base) || base < 1024 || base > 65532)
    throw new Error(`test-ports: EXACT_FIXTURE_PORT_BASE must be a port from 1024 to 65532, not ${said}`)
  const fixed = base === FIXED_PORTS[0]
  const out = resolve(app, '.exact/fixture-ports', String(base))
  const args = process.argv.slice(2).map((arg) => {
    if (fixed || !arg.endsWith('.test.contract')) return arg
    const source = resolve(process.cwd(), arg)
    const copy = resolve(out, relative(app, source))
    mkdirSync(dirname(copy), {recursive: true})
    writeFileSync(copy, movePorts(readFileSync(source, 'utf8'), base))
    return copy
  })
  const env = {...process.env}
  if (!fixed) {
    env.SEED_TEST_SERVER = `http://127.0.0.1:${base}`
    env.SEED_AGENTS_MOCK = `http://127.0.0.1:${base + 3}`
  }
  console.error(`test-ports: fixtures on ${base}–${base + 3}${fixed ? ' (the fixed ports)' : ''}`)
  const run = spawnSync(process.execPath, [resolve(app, 'exact.mjs'), 'test', ...args], {cwd: app, env, stdio: 'inherit'})
  process.exit(run.status ?? 1)
}
