// Run with `node --test tools/testflight-verify.test.mjs`. Runs the real verifier in a child process against the fake
// App Store Connect and clock in testflight-verify.fake-asc.mjs, with a throwaway API key in a temporary HOME.
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
import {generateKeyPairSync} from 'node:crypto'
import {mkdtempSync, mkdirSync, rmSync, writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'

const verifier = fileURLToPath(new URL('./testflight-verify.mjs', import.meta.url))
const fake = fileURLToPath(new URL('./testflight-verify.fake-asc.mjs', import.meta.url))

function verify({releaseMin, timeoutMin}) {
  const home = mkdtempSync(join(tmpdir(), 'testflight-verify-'))
  try {
    const dir = join(home, '.config/secrets/appstoreconnect-mintter-seed')
    mkdirSync(dir, {recursive: true})
    const {privateKey} = generateKeyPairSync('ec', {namedCurve: 'P-256'})
    writeFileSync(join(dir, 'key.p8'), privateKey.export({type: 'pkcs8', format: 'pem'}))
    writeFileSync(join(dir, 'key.json'), JSON.stringify({keyId: 'TEST', issuerId: 'test', p8: join(dir, 'key.p8')}))
    const env = {PATH: process.env.PATH, HOME: home, NOTIFY: '0', FAKE_RELEASE_MIN: String(releaseMin)}
    if (timeoutMin !== undefined) env.TIMEOUT_MIN = String(timeoutMin)
    const run = spawnSync(process.execPath, ['--import', fake, verifier, '2901.14.47', '0.1.0'], {
      env,
      encoding: 'utf8',
    })
    const lastPollMin = Number(run.stdout.match(/fake-asc last-poll-min=([\d.]+)/)?.[1])
    return {status: run.status, stdout: run.stdout, stderr: run.stderr, lastPollMin}
  } finally {
    rmSync(home, {recursive: true, force: true})
  }
}

test('by default it waits past 45 minutes for a processed build Apple releases to testers at minute 60', () => {
  const run = verify({releaseMin: 60})
  assert.equal(run.status, 0, run.stdout + run.stderr)
  assert.ok(run.lastPollMin >= 60, `last poll at minute ${run.lastPollMin}`)
  assert.match(run.stdout, /Seed 0\.1\.0 \(2901\.14\.47\) is on TestFlight and available to internal testers/)
})

test('TIMEOUT_MIN still caps the wait', () => {
  const run = verify({releaseMin: 60, timeoutMin: 45})
  assert.equal(run.status, 1, run.stdout + run.stderr)
  assert.ok(run.lastPollMin > 45 && run.lastPollMin < 46, `last poll at minute ${run.lastPollMin}`)
  assert.match(run.stdout, /still VALID \/ internal READY_FOR_BETA_SUBMISSION after 45 min; giving up waiting/)
})
