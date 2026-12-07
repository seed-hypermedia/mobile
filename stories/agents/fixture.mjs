// Shared helpers for the agents, activity and experience stories (not a story: no `.story.mjs`).
// The fixture server is up during a run: the mock agents on 3058 (its /dev/* also through 4790) and the mock
// activity on 4790. Every identity here is throwaway: the BIP39 test vector or a fixed test key.

export const FIXTURE = 'http://127.0.0.1:4790'
export const MOCK_AGENTS = 'http://127.0.0.1:3068'
/**
 * A time zone where it is now about midday (run.mjs starts every story on the real clock), so the notify fixture's "an hour ago" is Today and
 * "a day ago" is Yesterday whenever the story runs.
 */
export function middayClock() {
  let offset = 12 - new Date().getUTCHours()
  if (offset > 14) offset -= 24
  if (offset < -12) offset += 24
  return {EXACT_AGENT_TIME_ZONE: offset === 0 ? 'UTC' : `Etc/GMT${offset > 0 ? '-' : '+'}${Math.abs(offset)}`}
}
export const TEST_WORDS = 'abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about'
export const TEST_KEY = '{"keyB64":"BwcHBwcHBwcHBwcHBwcHBwcHBwcHBwcHBwcHBwcHBwc"}'
export const TEST_KEY_2 = '{"keyB64":"CAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAg"}'

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

/** A POST to the fixture server (a test's `request … as fixture`). */
export async function fixture(path, body = {}) {
  const res = await fetch(FIXTURE + path, {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(body)})
  if (!res.ok) throw new Error(`fixture ${path}: HTTP ${res.status} ${await res.text()}`)
  return res
}

/** The live (on-screen) nodes. */
async function live(t) {
  return (await t.session.tree()).nodes.filter((n) => !n.inactive)
}

/** The first live node whose text or accessibility label is `text` (a string, exact after trim, or a RegExp). */
function named(nodes, text) {
  const hit = (v) => v != null && (text instanceof RegExp ? text.test(String(v)) : String(v).trim() === text)
  return nodes.find((n) => hit(n.props.text)) ?? nodes.find((n) => hit(n.props.accessibilityLabel))
}

/** Asserts words a person reads are on screen (text or VoiceOver label), waiting up to `ms`. */
export async function seeText(t, text, ms = 8000) {
  const deadline = Date.now() + ms
  do {
    await t.settle()
    if (named(await live(t), text)) return
    await sleep(250)
  } while (Date.now() < deadline)
  throw new Error(`expected the words ${text instanceof RegExp ? text : `"${text}"`} on screen`)
}

/** Asserts words are not on screen. */
export async function noText(t, text) {
  await t.settle()
  if (named(await live(t), text)) throw new Error(`expected the words ${text instanceof RegExp ? text : `"${text}"`} gone`)
}

/** Taps the control a person names (its text or VoiceOver label). */
export async function tapText(t, text, ms = 8000) {
  const deadline = Date.now() + ms
  let node
  do {
    await t.settle()
    node = named(await live(t), text)
    if (node) break
    await sleep(250)
  } while (Date.now() < deadline)
  if (!node) throw new Error(`nothing to tap: the words "${text}" are not on screen`)
  await t.session.tap(node.id)
  await t.settle()
  await sleep(900)
}

/** The node for a testId, with its props (for disabled checks). */
export async function node(t, testId) {
  await t.see(testId)
  const nodes = await live(t)
  return nodes.find((n) => n.props.testId === testId)
}

/** Asserts a control is dimmed (disabled) or not. */
export async function expectDisabled(t, testId, disabled = true) {
  const n = await node(t, testId)
  const actual = !!(n?.props.disabled ?? n?.props.accessibilityState?.disabled)
  t.check(actual === disabled, `"${testId}" is ${actual ? 'dimmed' : 'enabled'}, expected ${disabled ? 'dimmed' : 'enabled'}`)
}

/** Waits for a testId's text to match. */
export async function waitText(t, testId, expected, ms = 15000) {
  const deadline = Date.now() + ms
  let actual
  do {
    try {
      actual = await t.text(testId)
      if (expected instanceof RegExp ? expected.test(actual) : actual === expected) return actual
    } catch {}
    await sleep(300)
  } while (Date.now() < deadline)
  throw new Error(`"${testId}" shows "${actual}", expected ${expected}`)
}

/**
 * The agents fixture: a story with `url: '/agents-test'` starts on the unlinked test route; its button makes a
 * throwaway identity restricted to the local mock agents server and opens the Agents tab.
 */
export async function useMockAgents(t, reset = '/dev/reset', extra = []) {
  await fixture(reset)
  for (const path of extra) await fixture(path)
  await t.tap('agents-test-key')
  await waitText(t, 'agents-server', /Online/)
}

/** Points the app at the fixture server and imports the fixed test key as "Reader" (the activity tests' setup). */
export async function readerOnFixture(t, {scenario, name = 'Reader', key = TEST_KEY} = {}) {
  await fixture('/activity/reset', scenario ? {scenario} : {})
  await t.tap('tab-me')
  await t.tap('me-server')
  await t.type('me-server-input', FIXTURE)
  await t.tap('me-server-connect')
  await t.back()
  await t.tap('me-import')
  await t.type('me-import-text', key)
  await t.type('me-import-name', name)
  await t.tap('me-import-save')
  await t.expectText('me-current-name', name)
  await notifyClock(t)
}

/** Waits for a live node whose testId matches `pattern`; returns that testId (for rows whose ids the server picks). */
export async function seeIdLike(t, pattern, ms = 15000) {
  const deadline = Date.now() + ms
  do {
    await t.settle()
    const hit = (await live(t)).find((n) => n.props.testId && pattern.test(n.props.testId))
    if (hit) return hit.props.testId
    await sleep(250)
  } while (Date.now() < deadline)
  throw new Error(`expected something matching ${pattern} on screen`)
}

/** Scrolls a list or scroller the way a wheel does (dy > 0 scrolls down, < 0 up). */
export async function scroll(t, testId, dy) {
  await t.see(testId)
  await t.session.tap(testId, {wheel: [0, dy]})
  await t.settle()
  await sleep(700)
}

/** Taps a button of an open alert (by the alert's title and the button's words), as a person answers it. */
export async function answerAlert(t, title, button) {
  await t.settle()
  const nodes = (await t.session.tree()).nodes
  const at = nodes.findIndex((n) => !n.inactive && n.props.accessibilityRole === 'alertdialog' && n.props.accessibilityLabel === title)
  if (at < 0) throw new Error(`no alert "${title}"`)
  const depth = nodes[at].depth
  for (let i = at + 1; i < nodes.length && nodes[i].depth > depth; i++) {
    if (nodes[i].props.text !== button) continue
    let j = i - 1
    while (j > at && !(nodes[j].depth < nodes[i].depth && nodes[j].type === 'Control')) j--
    await t.session.tap(j > at ? nodes[j].id : nodes[i].id)
    await t.settle()
    await sleep(900)
    return
  }
  throw new Error(`the alert "${title}" has no "${button}"`)
}

/** Taps the on-screen copy of a testId (a covered screen can hold another view with the same testId). */
export async function tapLive(t, testId) {
  const n = await liveNode(t, testId)
  if (process.env.STORY_DEBUG) console.log('tapLive', testId, n.id)
  await t.session.tap(n.id)
  await t.settle()
  await sleep(900)
}

/**
 * Sets the notify fixture's clock to the app's. Under the story driver the app's clock advances only while it works
 * (an idle minute is a few milliseconds to it), so its signed times fall behind the wall clock by about as long as the
 * story has run, and notify refuses anything outside ±20 s. Call before each step that reaches the Inbox.
 */
export async function notifyClock(t) {
  const st = await t.session.state()
  const now = Math.round(st.time.epochAtZero + Number(st.clock))
  await fixture('/activity/time', {now})
}

/** Keeps the notify fixture's clock on the app's at the start of every step (see notifyClock). */
export function followAppClock(t) {
  const step = t.step
  t.step = (caption, body) => step(caption, async () => {
    await notifyClock(t).catch(() => {})
    await body()
  })
}

/** Waits for the on-screen copy of a testId and returns its node. */
async function liveNode(t, testId, ms = 8000) {
  const deadline = Date.now() + ms
  let last
  do {
    await t.settle()
    const found = (await live(t)).filter((x) => x.props.testId === testId)
    if (found.length) {
      last = found.at(-1)
      // A dismissed screen can linger in the tree: the copy laid out inside the viewport is the one a person sees.
      const {nodes, viewport} = await t.session.layout()
      const shown = found.filter((f) => nodes.some((b) => b.id === f.id && b.w > 0 && b.h > 0 && b.x + b.w > 0 && b.y + b.h > 0 && b.x < viewport.w && b.y < viewport.h))
      if (shown.length) return shown.at(-1)
      if (found.length === 1 && Date.now() + 2000 > deadline) return found[0]
    }
    await sleep(300)
  } while (Date.now() < deadline)
  if (last) return last
  throw new Error(`"${testId}" is not on screen`)
}

/** Types into the on-screen copy of a field. */
export async function typeLive(t, testId, text) {
  const n = await liveNode(t, testId)
  await t.session.type(n.id, text)
  await t.settle()
  await sleep(450)
}

/** Opens an address from the toolbar's address pill, as a Seed page or (browse) as a web page. */
export async function openAddress(t, url, {browse = false} = {}) {
  await tapLive(t, 'trail-address')
  await typeLive(t, 'site-url', url)
  await tapLive(t, browse ? 'site-url-browse' : 'site-url-open')
}

/**
 * Lets the app's own clock run `ms` (its timers: reconnect backoff, polling). Under the story driver the app's clock
 * does not advance while it is idle, so a wait a person would simply sit through is given to it here.
 */
export async function letTimePass(t, ms) {
  for (let left = ms; left > 0; left -= 1000) {
    await t.session.clock(`+${Math.min(1000, left)}`)
    await sleep(300)
  }
  await t.settle()
}

/** Taps the button whose words are `text` (its own testId-less control). */
export async function tapButtonText(t, text) {
  await seeText(t, text)
  const nodes = (await t.session.tree()).nodes
  const i = nodes.findIndex((n) => !n.inactive && n.props.text === text)
  let j = i - 1
  while (j >= 0 && !(nodes[j].depth < nodes[i].depth && ['Pressable', 'Control'].includes(nodes[j].type))) j--
  await t.session.tap(j >= 0 ? nodes[j].id : nodes[i].id)
  await t.settle()
  await sleep(900)
}
