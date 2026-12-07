// US-APP-02 Move around the app.
// https://hyper.media/hm/z6MkpVa5nMUR5ZaUEyV1SE48KTNbwTuHRd83RwLgMKc4nGU3/mobile/user-workflows/experience/move-around-the-app
// Public hyper.media documents and example.com; the notification comes from the local notify fixture and the
// identity is the fixed test key.
import {expectDisabled, middayClock, readerOnFixture, seeText, followAppClock, openAddress} from '../agents/fixture.mjs'

export default {
  id: 'US-APP-02',
  title: 'Move around the app',
  story: 'mobile/user-workflows/experience/move-around-the-app',
  env: middayClock(),
  async run(t) {
    followAppClock(t)
    await t.step('Open a page from the address, then another in the same tab', async () => {
      await openAddress(t, 'https://hyper.media/protocol/documents')
      await t.expectText('doc-title', 'Documents')
      await openAddress(t, 'https://hyper.media/protocol/comments')
      await t.expectText('doc-title', 'Comments')
    })
    await t.pending('Search and go in place of "Open site"; following a link in the body', 'in review: mobile#3; the driver cannot tap a link in text')
    await t.step('Back and Forward in the toolbar', async () => {
      await t.tap('trail-back')
      await t.expectText('doc-title', 'Documents')
      await t.tap('trail-forward')
      await t.expectText('doc-title', 'Comments')
      await expectDisabled(t, 'trail-forward', true)
    })
    await t.step('A second tab: "New tab", count 2, a web page there', async () => {
      await t.tap('trail-tabs')
      await t.tap('trail-new')
      await t.expectText('trail-tabs', '2')
      await openAddress(t, 'https://example.com', {browse: true})
      await t.expectText('trail-proof', 'Web page · not signed')
    })
    await t.step('Tabs again: the first tab brings back the Seed page', async () => {
      await t.tap('trail-tabs')
      await seeText(t, /^Selected · /)
      await seeText(t, 'Comments')
      await t.tap(await firstTab(t))
      await t.expectText('doc-title', 'Comments')
    })
    await t.step('Open Me from the identity button, come back with "Read"', async () => {
      await t.tap('trail-identity')
      await t.see('me-list')
      await t.tap('tab-read')
      await t.expectText('doc-title', 'Comments')
      await expectDisabled(t, 'trail-back', false)
    })
    await t.pending('The Identity sheet opens over the page and closes with "Done"', 'in review: mobile#2')
    await t.pending('Inbox and Agents from the Identity sheet, each with "Done"', 'in review: mobile#2')
    await t.step('The shortcuts: Ask opens Agents, the bell opens Activity', async () => {
      await t.tap('trail-ask')
      await t.see('agents-placeholder')
      await t.tap('tab-read')
      await t.tap('trail-tabs')
      await t.tap('trail-new')
      await t.tap('start-inbox')
      await t.see('activity-placeholder')
    })
    await t.step('Open a notification: it is read, the page opens in the browser', async () => {
      await readerOnFixture(t)
      await t.tap('tab-activity')
      await t.expectText('activity-unread-count', '2 unread')
      await t.tap('activity-row-today')
      await t.expectText('doc-title', 'Hypermedia', 15000)
      await t.tap('tab-activity')
      await t.expectText('activity-unread-count', '1 unread')
    })
    await t.pending('Agents keeps its own stack between openings', 'in review: mobile#2')
    await t.pending('Relaunch: the server, identity and agent server are kept', 'a story run cannot relaunch the app')
  },
}

/** The testId of the tab row that is not selected (the first tab). */
async function firstTab(t) {
  const {nodes} = await t.session.tree()
  const rows = nodes.filter((n) => !n.inactive && /^trail-select-/.test(n.props.testId ?? ''))
  const i = nodes.indexOf(rows[0])
  t.check(rows.length === 2, `Browser tabs lists ${rows.length} tabs`)
  return rows[0].props.testId ?? nodes[i].props.testId
}
