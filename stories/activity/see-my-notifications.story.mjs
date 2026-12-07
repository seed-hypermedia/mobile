// US-ACT-01 See my notifications.
// https://hyper.media/hm/z6MkpVa5nMUR5ZaUEyV1SE48KTNbwTuHRd83RwLgMKc4nGU3/mobile/user-workflows/activity/see-my-notifications
// The app reads its notifications from the local notify fixture; the identity is the fixed test key.
import {middayClock, readerOnFixture, seeText, followAppClock} from '../agents/fixture.mjs'

export default {
  id: 'US-ACT-01',
  title: 'See my notifications',
  story: 'mobile/user-workflows/activity/see-my-notifications',
  env: middayClock(),
  async run(t) {
    followAppClock(t)
    await t.step('With no identity, the Inbox says how to choose one', async () => {
      await t.tap('start-inbox')
      await seeText(t, 'No identity selected')
      await t.see('activity-open-me')
      await t.gone('activity-settings')
    })
    await t.step('Choose an identity, "Reader", on the local notify server', async () => {
      await readerOnFixture(t)
      await t.tap('tab-read')
      await t.see('start-title')
    })
    await t.step('Tap the bell on Start: the Inbox opens', async () => {
      await t.tap('start-inbox')
      await t.see('activity-settings')
      await t.see('activity-refresh')
    })
    await t.pending('The Inbox opens over the browser, titled "Inbox", with "Done"', 'in review: mobile#2')
    await t.step('Read the summary: "2 unread" and "Mark all read"', async () => {
      await t.expectText('activity-unread-count', '2 unread')
      await t.expectText('activity-mark-all', 'Mark all read')
    })
    await t.step('Scan the rows: Today, Yesterday; who, what, when; unread dots', async () => {
      await seeText(t, 'Today')
      await seeText(t, 'Yesterday')
      await t.expectText('activity-row-today', /Ana replied to you inHypermedia/)
      await t.see('activity-unread-today')
      await t.expectText('activity-row-earlier', /Ben mentioned you inHypermedia/)
      await t.gone('activity-unread-earlier')
      await t.see('activity-unread-yesterday')
    })
    await t.step('Check again with the refresh symbol', async () => {
      await t.tap('activity-refresh')
      await t.gone('activity-error')
      await t.expectText('activity-unread-count', '2 unread')
    })
    await t.pending('Switch identity from the Identity sheet and open "Inbox"', 'in review: mobile#2')
    await t.pending('Tap "Done": the browser returns on the same page', 'in review: mobile#2')
  },
}
