// Shared moves for the reading stories. Not a story itself (run.mjs only runs *.story.mjs).

/** The Seed documentation space: the first example bookmark on a fresh Start. */
export const DOCS = 'z6MkfzKMhF9k1oPaQsShWAg8xJzbWf5kaZgn1MkeZvhcAsmB'

/** Opens an address with the Open site sheet (main's stand-in for Search and go) and waits for the page title. */
export async function openSite(t, address, title) {
  await t.tap('open-site')
  await t.type('site-url', address)
  await t.tap('site-url-open')
  if (title) await t.expectText('doc-title', title)
}

/** Delivers an address the way iOS hands an hm:// link to Seed (app.json protocol_handlers → /d/<encoded>). */
export async function deepLink(t, address) {
  await t.session.type('app', '/d/' + encodeURIComponent(address))
  await t.settle()
  await t.pause(900)
}

/** Taps the first link in a block's text, as a finger on the link's first word. */
export async function tapLinkIn(t, blockTestId) {
  await t.see(blockTestId)
  const {nodes} = await t.session.tree()
  const root = nodes.find((n) => n.props.testId === blockTestId)
  const queue = [root.id]
  while (queue.length) {
    const id = queue.shift()
    const node = nodes.find((n) => n.id === id)
    if (node.type === 'Text' && String(node.props.text ?? '').startsWith('[')) {
      await t.session.tap(node.id, {at: [10, 10]})
      await t.settle()
      await t.pause(900)
      return
    }
    queue.push(...nodes.filter((n) => n.parent === id).map((n) => n.id))
  }
  t.check(false, `no link at the start of a text in ${blockTestId}`)
}

/** Scrolls the page by dy points (positive scrolls down). */
export async function scroll(t, dy, target = 'doc-content') {
  await t.session.tap(target, {wheel: [0, dy]})
  await t.settle()
  await t.pause(400)
}

/** Whether a control is disabled right now. */
export async function disabled(t, target) {
  await t.see(target)
  const node = await t.session.find(target, true, false)
  return Boolean(node.props.disabled)
}

/** The accessibility label of a target. */
export async function label(t, target) {
  await t.see(target)
  const node = await t.session.find(target, true, false)
  return String(node.props.accessibilityLabel ?? '')
}

/** The one share request the app holds, answered as a person closing the sheet. Returns its {title, text, url}. */
export async function takeShare(t, choice = 'cancel') {
  const shares = (await t.session.state()).pending.filter((p) => p.device?.capability === 'share')
  t.check(shares.length === 1, `expected the share sheet, found ${shares.length} share requests`)
  const args = shares[0].device.args
  await t.pause(1200)
  await t.session.tap(`@${shares[0].ticket}`, {choice})
  await t.settle()
  return args
}

/** Scrolls until a target is in view, as a person scrolling down to it. */
export async function reveal(t, target) {
  await t.see(target)
  await t.session.reveal((await t.session.find(target)).id)
  await t.settle()
  await t.pause(900)
}

/** The id of the active node whose text or accessibility label is exactly `text`, waiting up to `ms` for it. */
export async function nodeWithText(t, text, ms = 10000) {
  const deadline = Date.now() + ms
  do {
    await t.settle()
    const {nodes} = await t.session.tree()
    const node = nodes.find((n) => !n.inactive && (n.props.text === text || n.props.accessibilityLabel === text))
    if (node) return node.id
    await t.pause(300)
  } while (Date.now() < deadline)
  t.check(false, `expected "${text}" on screen`)
}

/** Taps the view showing `text`, scrolling it into view first. */
export async function tapText(t, text) {
  const id = await nodeWithText(t, text)
  await t.session.reveal(id)
  await t.settle()
  await t.pause(600)
  await t.session.tap(id)
  await t.settle()
  await t.pause(900)
}

/** Seedteamtalks: a space with documents, a collection, an agent (Clerk) and an app (CRM). */
export const TEAM = 'z6MkuBbsB1HbSNXLvJCRCrPhimY6g7tzhr4qvcYKPuSZzhno'

/** Turns the network off (`fail`) or back on (`pass`) for addresses starting with `prefix`. */
export async function network(t, mode, prefix = 'https:') {
  await t.session.op({op: 'prefer', faults: {[mode]: prefix}})
}

/** The ids of the open tabs, in the order the Tabs sheet lists them. */
export async function tabIds(t) {
  await t.see('trail-new')
  const {nodes} = await t.session.tree()
  return nodes.map((n) => /^trail-select-(\d+)$/.exec(n.props.testId ?? '')?.[1]).filter(Boolean)
}

/** Asserts a view with this text or accessibility label is on screen. */
export async function seeNamed(t, text) {
  await nodeWithText(t, text)
}
