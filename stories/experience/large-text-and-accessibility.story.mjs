// US-APP-04 Large text and accessibility.
// https://hyper.media/hm/z6MkpVa5nMUR5ZaUEyV1SE48KTNbwTuHRd83RwLgMKc4nGU3/mobile/user-workflows/experience/large-text-and-accessibility
// The text size is set very large; checks read what VoiceOver says (labels) and that controls keep their size.
// The Inbox rows come from the local notify fixture, for the fixed test key.
import {middayClock, readerOnFixture, seeText, followAppClock, openAddress} from '../agents/fixture.mjs'

/** Asserts a control is at least 44 points square. */
async function fingerSized(t, testId) {
  await t.see(testId)
  const {nodes} = await t.session.layout()
  const node = (await t.session.tree()).nodes.find((n) => !n.inactive && n.props.testId === testId)
  const box = nodes.find((n) => n.id === node.id)
  t.check(box && box.w >= 44 && box.h >= 44, `"${testId}" is ${box?.w}×${box?.h} points, under 44`)
}

export default {
  id: 'US-APP-04',
  title: 'Large text and accessibility',
  story: 'mobile/user-workflows/experience/large-text-and-accessibility',
  env: middayClock(),
  async run(t) {
    followAppClock(t)
    await t.step('Set the largest text size', async () => {
      await t.session.prefer({'root-font-size': 28})
      await t.settle()
    })
    await t.step('The toolbar reads in order, each control finger-sized', async () => {
      await seeText(t, 'Identity: none, read only')
      await seeText(t, 'Search or enter address')
      await seeText(t, 'Tabs, 1 open')
      await seeText(t, 'Browser navigation')
      for (const label of ['Back', 'Forward', 'Share', 'Ask an agent']) await seeText(t, label)
      for (const id of ['trail-identity', 'trail-tabs', 'trail-back', 'trail-forward', 'trail-share', 'trail-ask']) await fingerSized(t, id)
    })
    await t.step('The Start bar: "New tab" heading, then "Inbox"', async () => {
      await t.expectText('start-title', 'New tab')
      await seeText(t, 'Inbox')
    })
    await t.pending('The search button reads "Search or enter address"', 'in review: mobile#3')
    await t.step('A Seed page says what it is: "Address: Documents, Seed · hyper.media"', async () => {
      await openAddress(t, 'https://hyper.media/protocol/documents')
      await t.expectText('doc-title', 'Documents')
      await seeText(t, 'Address: Documents, Seed · hyper.media')
    })
    await t.pending('The address reads "Signed · hyper.media · v4"; one-line byline', 'in review: mobile#1, mobile#4')
    await t.pending('Cite counts and margin notes read as sentences', 'in review: mobile#4')
    await t.step('The bar buttons are named: Bookmark, Directory, Discussion', async () => {
      await seeText(t, 'Bookmark')
      await seeText(t, 'Directory')
      await seeText(t, /^Discussion/)
    })
    await t.step('Tabs: "Selected · " in words, "Close tab: Documents"', async () => {
      await t.tap('trail-tabs')
      await seeText(t, 'Selected · Documents')
      await seeText(t, 'Close tab: Documents')
      await t.back()
    })
    await t.pending('Page details and the Identity sheet at the largest size', 'in review: mobile#1, mobile#2')
    await t.step('The Inbox: "Email notifications", "Refresh activity", "Unread"', async () => {
      await readerOnFixture(t)
      await t.tap('tab-activity')
      await seeText(t, 'Email notifications')
      await seeText(t, 'Refresh activity')
      await t.see('activity-unread-today')
      await seeText(t, 'Unread')
    })
    await t.pending('Search and go rows read their title and detail', 'in review: mobile#3')
  },
}
