import {spawnSync} from 'node:child_process'

// Shared moves for the identity, vault and discussion story scripts (not a story: run.mjs only runs *.story.mjs).
// Throwaway keys only: public BIP39 test vectors and a fixed test key file, never a real identity.

/** BIP39 test vector "abandon … about": account z6Mk…YJ2f. */
export const ABANDON = 'abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about'
/** BIP39 test vector "legal winner …": the throwaway identity the repo's tests sign with on dev.hyper.media. */
export const LEGAL_WINNER = 'legal winner thank year wave sausage worth useful legal winner thank yellow'
/** BIP39 test vector "letter advice cage …": a throwaway identity for profile writes on dev.hyper.media. */
export const LETTER_ADVICE = 'letter advice cage absurd amount doctor acoustic avoid letter advice cage above'
/** A fixed test key file (every key byte 0x07): account z6Mk…5T3Z. */
export const KEY_FILE = '{"keyB64":"BwcHBwcHBwcHBwcHBwcHBwcHBwcHBwcHBwcHBwcHBwc"}'

/** The mock vault in the fixture server (tools/mock-vault). */
export const MOCK_VAULT = 'http://127.0.0.1:4790/vault'

/** From the Me tab: imports `text` under the key name `name`; it becomes current. */
export async function importIdentity(t, text, name, shownAs = name) {
  await t.tap('me-import')
  await t.type('me-import-text', text)
  await t.type('me-import-name', name)
  await t.tap('me-import-save')
  if (shownAs instanceof RegExp) await t.expectText('me-current-name', shownAs)
  else if (shownAs) await t.expectText('me-current-name', shownAs)
}

/** Me tab, Server, "dev.hyper.media", back: writes in a story never reach hyper.media. */
export async function useDevServer(t) {
  await t.tap('tab-me')
  await t.tap('me-server')
  await t.tap('me-server-dev')
  await t.back()
  await t.expectText('me-server-host', 'dev.hyper.media')
}

/** Calls the mock vault's test controls (reset, approve, remote-add, state). */
export async function vaultControl(path, body = {}) {
  const res = await fetch(`${MOCK_VAULT}/__test/${path}`, {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify(body),
  })
  if (!res.ok) throw new Error(`mock vault ${path}: HTTP ${res.status}`)
  return res.json()
}

/** Approves the link the Connect vault sheet shows, as the person would in the vault's browser page. */
export async function approveInBrowser(t) {
  const link = new URL(await t.text('vault-connect-link'))
  const token = new URLSearchParams(link.hash.slice(1)).get('token')
  t.check(token, `the connect link carries no token in its fragment: ${link}`)
  await vaultControl('approve', {token})
  backToSeed()
}

/** "Connect" opened the link in Safari, outside the app; the person switches back to Seed. */
export function backToSeed() {
  const back = spawnSync('xcrun', ['simctl', 'launch', process.env.EXACT_SIM, 'media.hyper.seed'], {encoding: 'utf8'})
  if (back.status !== 0) throw new Error(`could not switch back to Seed: ${back.stderr}`)
}

/**
 * Lets `ms` of app time pass in steps of `step`: the agent holds the app's clock (timers, polls, countdowns) and only
 * `settle`s it, so time-driven behaviour moves only when a story advances it, as tools/mock-vault/drive.mjs does.
 */
export async function passTime(t, ms, step = 1000) {
  for (let done = 0; done < ms; done += step) {
    await t.session.clock(`+${step}`)
    await t.session.clock('data')
    await t.settle()
  }
}

/** Lets the app's two-second checks run until `target` is on screen (or `ms` of app time passes). */
export async function waitInApp(t, target, ms = 20000) {
  for (let done = 0; done <= ms; done += 2000) {
    const nodes = (await t.session.tree()).nodes
    try {
      if (await t.session.find(target, false, true, nodes)) return
    } catch {}
    await passTime(t, 2000, 2000)
  }
  throw new Error(`expected "${target}" on screen`)
}

/** On Vault: connects to the mock vault and waits for the sheet to close on "Remote". */
export async function connectVault(t) {
  await t.type('vault-url', MOCK_VAULT)
  await t.tap('vault-connect')
  await t.expectText('vault-connect-status', 'Approve this device')
  await approveInBrowser(t)
  await waitInApp(t, 'Connected')
  await passTime(t, 2000)
  await t.expectText('vault-mode', 'Remote')
}

// `t.see` and `t.tap` find only testIds (stories/lib.mjs calls `session.find` with `named = false`), so these two find a
// target by testId, else by its accessible label or text, as a person reads the screen.
/** Waits up to `ms` for a testId, label or text to be on screen. */
export async function see(t, target, ms = 8000) {
  const deadline = Date.now() + ms
  do {
    await t.settle()
    const nodes = (await t.session.tree()).nodes
    try {
      if (await t.session.find(target, false, true, nodes)) return
    } catch (error) {
      // Several views carry the name (an open alert's "Cancel" and the hidden alerts' ones): it is on screen.
      if (/names \d+ views/.test(String(error?.message))) return
      throw error
    }
    await t.pause(250)
  } while (Date.now() < deadline)
  throw new Error(`expected "${target}" on screen`)
}

/**
 * Taps a testId, label or text. When several views carry the name (an open alert's "Cancel" and the hidden alerts'
 * ones), `last` taps the last of them in tree order, the alert presented last.
 */
export async function tapNamed(t, target, {last = false} = {}) {
  await see(t, target)
  try {
    await t.session.tap(target)
  } catch (error) {
    const ids = last && /names \d+ views: (.*?);/.exec(String(error?.message))?.[1].match(/\d+(?= )/g)
    if (!ids) throw error
    await t.session.tap(Number(ids.at(-1)))
  }
  await t.settle()
  await t.pause(900)
}
