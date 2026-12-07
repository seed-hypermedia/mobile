// US-APP-05 Always know what is happening.
// https://hyper.media/hm/z6MkpVa5nMUR5ZaUEyV1SE48KTNbwTuHRd83RwLgMKc4nGU3/mobile/user-workflows/experience/always-know-what-is-happening
// A fresh install with no identity, reading public hyper.media documents. Airplane Mode is stood in for by the
// agent session failing every read of one page (/protocol/comments).
import {seeText, openAddress} from '../agents/fixture.mjs'

const DOCS = 'https://hyper.media/protocol/documents'
const SPACE = 'z6MkfzKMhF9k1oPaQsShWAg8xJzbWf5kaZgn1MkeZvhcAsmB'
const OFFLINE = [
  `https://hyper.media/api/Resource?id=${encodeURIComponent(`hm://${SPACE}/protocol/comments`)}`,
  `https://hyper.media/api/Resource?id=hm://${SPACE}/protocol/comments`,
].join('\n')

export default {
  id: 'US-APP-05',
  title: 'Always know what is happening',
  story: 'mobile/user-workflows/experience/always-know-what-is-happening',
  env: {EXACT_AGENT_FAIL_FETCH: OFFLINE},
  async run(t) {
    await t.pending('Search and go reads "Opening…" while an address opens', 'in review: mobile#3')
    await t.step('Open a page: it says it is loading, then the page arrives', async () => {
      await openAddress(t, DOCS)
      await t.expectText('doc-title', 'Documents')
    })
    await t.step('Offline: a page says it could not reach the server, with "Retry"', async () => {
      await openAddress(t, 'https://hyper.media/protocol/comments')
      await seeText(t, "Couldn't reach the server.", 20000)
      await seeText(t, 'Check your connection, then try again.')
      await seeText(t, 'Retry')
    })
    await t.step('Tap Back: the page I had returns', async () => {
      await t.tap('trail-back')
      await t.expectText('doc-title', 'Documents')
    })
    await t.pending('Page details counts its facts with "Loading…"', 'in review: mobile#1')
    await t.pending('Search and go shows "Searching…" under "Seed network"', 'in review: mobile#3')
    await t.step('Open a web page: its actions say "Reload" once loaded', async () => {
      await openAddress(t, 'https://example.com', {browse: true})
      await t.expectText('trail-proof', 'Web page · not signed')
      await t.expectText('web-reload', 'Reload', 20000)
    })
    await t.pending('"Changed since you looked" on Start', 'in review: mobile#5')
    await t.step('No identity: Me says "No identity yet" and what to do', async () => {
      await t.tap('trail-identity')
      await t.see('me-empty')
      await seeText(t, 'No identity yet')
      await seeText(t, 'Create one to comment and talk to agents, or import one you already have.')
    })
    await t.pending('The Identity sheet\'s "No identity" row, "Read only. Nothing is signed."', 'in review: mobile#2')
    await t.step('No identity: the Inbox says so, with "Open Me"', async () => {
      await t.tap('tab-activity')
      await seeText(t, 'No identity selected')
      await seeText(t, 'Choose or create an identity in Me to see its replies and mentions.')
      await t.expectText('activity-open-me', 'Open Me')
    })
    await t.step('No identity: Agents reads "Choose an identity to connect"', async () => {
      await t.tap('tab-agents')
      await t.expectText('agents-server', 'https://agentic.seed.hyper.mediaChoose an identity to connect')
      await seeText(t, 'Choose an identity')
      await seeText(t, 'Agent servers accept signed requests. Choose or create an identity in Me to start a conversation.')
      await t.expectText('agents-identity', 'Open Me')
    })
    await t.step('Open the vault: where it is stored and what it holds', async () => {
      await t.tap('agents-identity')
      await t.tap('me-vault')
      await t.expectText('vault-mode', 'Local')
      await t.expectText('vault-empty', 'No identities yet')
    })
    await t.pending('"Sync now" reads "Syncing…" while it runs', 'needs a connected remote vault')
  },
}
