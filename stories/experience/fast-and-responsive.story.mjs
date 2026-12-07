// US-APP-08 Fast and responsive.
// https://hyper.media/hm/z6MkpVa5nMUR5ZaUEyV1SE48KTNbwTuHRd83RwLgMKc4nGU3/mobile/user-workflows/experience/fast-and-responsive
// On the simulator, not a real iPhone: the turn budget is a device check, so this shows the behaviour, not the timing.
// The conversation is on the local mock agents server, with a throwaway identity.
import {openAddress, scroll, seeText, tapLive, useMockAgents} from '../agents/fixture.mjs'

export default {
  id: 'US-APP-08',
  title: 'Fast and responsive',
  story: 'mobile/user-workflows/experience/fast-and-responsive',
  url: '/agents-test',
  async run(t) {
    await t.step('Launch: Start draws "New tab", the toolbar and the bookmarks', async () => {
      await useMockAgents(t)
      await t.tap('tab-read')
      await t.expectText('start-title', 'New tab')
      await t.see('trail-address')
      await t.see('bookmark-tile-0')
    })
    await t.pending('"Changed since you looked" waits for its check', 'in review: mobile#5')
    await t.step('Act while a page loads: Tabs opens at once', async () => {
      await openAddress(t, 'https://hyper.media/protocol/documents')
      await tapLive(t, 'trail-tabs')
      await seeText(t, 'Browser tabs')
      await t.back()
      await t.expectText('doc-title', 'Documents')
    })
    await t.step('Refresh without a blank: the page stays while it reloads', async () => {
      await scroll(t, 'doc-content', -800)
      await t.expectText('doc-title', 'Documents')
    })
    await t.step('Scroll quickly: row 2 folds and returns', async () => {
      await scroll(t, 'doc-content', 1200)
      await scroll(t, 'doc-content', 1200)
      await t.gone('trail-back')
      await scroll(t, 'doc-content', -150)
      await t.see('trail-back')
    })
    await t.pending('Search and go drops an older answer', 'in review: mobile#3')
    await t.pending('Page details opens at once and fills in', 'in review: mobile#1')
    await t.pending('The Inbox stops asking after "Done"', 'in review: mobile#2')
    await t.step('Create an identity: "Generating…", then the 12 words', async () => {
      await t.tap('trail-identity')
      await t.tap('me-create')
      await t.see('me-words', 15000)
      await t.tap('me-create-cancel')
    })
    await t.pending('Sync a large vault while using the app', 'needs a vault account')
    await t.step('A long conversation opens at its end; my bubble appears at once', async () => {
      await t.tap('tab-agents')
      await t.tap('agent-mock-agent-1')
      await t.tap('session-mock-session')
      await t.see('message-mock-session-17', 15000)
      await t.type('agents-composer', 'Quick question')
      await t.tap('agents-send')
      await seeText(t, 'Quick question', 2000)
    })
  },
}
