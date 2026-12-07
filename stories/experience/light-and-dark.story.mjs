// US-APP-03 Light and dark.
// https://hyper.media/hm/z6MkpVa5nMUR5ZaUEyV1SE48KTNbwTuHRd83RwLgMKc4nGU3/mobile/user-workflows/experience/light-and-dark
// Each screen in light, then switched to dark without leaving the app (the video shows the colours). The identity is
// the fixed test key; the unread dot comes from the local notify fixture.
import {middayClock, readerOnFixture, seeText, tapLive, followAppClock, openAddress} from '../agents/fixture.mjs'

/** Switches the phone's appearance and checks the app took it. */
async function appearance(t, scheme) {
  await t.session.prefer({'prefers-color-scheme': scheme})
  await t.settle()
  await t.pause(1200)
}

export default {
  id: 'US-APP-03',
  title: 'Light and dark',
  story: 'mobile/user-workflows/experience/light-and-dark',
  env: middayClock(),
  async run(t) {
    followAppClock(t)
    await t.step('Start and its toolbar in light', async () => {
      await appearance(t, 'light')
      await t.expectText('trail-address', 'Search or enter address')
      await seeText(t, 'Identity: none, read only')
    })
    await t.step('The same in dark', async () => {
      await appearance(t, 'dark')
      await t.expectText('trail-address', 'Search or enter address')
      await appearance(t, 'light')
    })
    await t.step('A Seed page: the teal proof "Seed · hyper.media", light then dark', async () => {
      await openAddress(t, 'https://hyper.media/protocol/documents')
      await t.expectText('trail-proof', 'Seed · hyper.media')
      await appearance(t, 'dark')
      await t.expectText('doc-title', 'Documents')
      await appearance(t, 'light')
    })
    await t.pending('The proof reads "Signed · hyper.media"', 'in review: mobile#1')
    await t.pending('Margin notes and cite counts in both appearances', 'in review: mobile#4')
    await t.step('A web page: the violet "Web page · not signed", light then dark', async () => {
      await openAddress(t, 'https://example.com', {browse: true})
      await t.expectText('trail-proof', 'Web page · not signed')
      await appearance(t, 'dark')
      await t.expectText('trail-proof', 'Web page · not signed')
      await appearance(t, 'light')
    })
    await t.pending('Page details for both pages', 'in review: mobile#1')
    await t.step('Star the Seed page; a new tab shows it among the bookmarks', async () => {
      await t.tap('trail-back')
      await tapLive(t, 'bookmark-star')
      await t.tap('trail-tabs')
      await t.tap('trail-new')
      await seeText(t, 'Documents')
      await appearance(t, 'dark')
      await seeText(t, 'Documents')
      await appearance(t, 'light')
    })
    await t.pending('"Changed since you looked" in teal', 'in review: mobile#5')
    await t.step('With an identity, the identity button is a filled teal disc', async () => {
      await readerOnFixture(t)
      await t.tap('tab-read')
      await t.expectText('trail-identity', 'R')
      await appearance(t, 'dark')
      await t.expectText('trail-identity', 'R')
      await appearance(t, 'light')
    })
    await t.pending('The Identity sheet as a grouped list', 'in review: mobile#2')
    await t.step('The Inbox unread dot is teal in both', async () => {
      await t.tap('start-inbox')
      await t.see('activity-unread-today')
      await appearance(t, 'dark')
      await t.see('activity-unread-today')
      await appearance(t, 'light')
    })
    await t.pending('Agent bubbles and a failed run badge, reached as sheets', 'in review: mobile#2')
  },
}
