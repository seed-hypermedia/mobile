// US-ACT-03 Mark all notifications read.
// https://hyper.media/hm/z6MkpVa5nMUR5ZaUEyV1SE48KTNbwTuHRd83RwLgMKc4nGU3/mobile/user-workflows/activity/mark-all-read
// The local notify fixture holds two unread notifications for the fixed test key.
import {expectDisabled, middayClock, readerOnFixture, followAppClock} from '../agents/fixture.mjs'

export default {
  id: 'US-ACT-03',
  title: 'Mark all notifications read',
  story: 'mobile/user-workflows/activity/mark-all-read',
  env: middayClock(),
  async run(t) {
    followAppClock(t)
    await t.step('An identity, "Reader", with unread notifications', async () => {
      await readerOnFixture(t)
      await t.tap('tab-read')
    })
    await t.step('Open the Inbox from the bell on Start', async () => {
      await t.tap('start-inbox')
      await t.see('activity-mark-all')
    })
    await t.pending('The Inbox opens over the browser with "Done"', 'in review: mobile#2')
    await t.step('Read the count: "2 unread"; unread rows have a dot', async () => {
      await t.expectText('activity-unread-count', '2 unread')
      await t.see('activity-unread-today')
      await t.see('activity-unread-yesterday')
    })
    await t.step('Tap "Mark all read": "All caught up", every dot gone', async () => {
      await t.tap('activity-mark-all')
      await t.expectText('activity-unread-count', 'All caught up')
      await t.gone('activity-unread-today')
      await t.gone('activity-unread-yesterday')
    })
    await t.step('The rows stay where they were; the button is dimmed', async () => {
      await t.see('activity-row-today')
      await t.see('activity-row-earlier')
      await t.see('activity-row-yesterday')
      await expectDisabled(t, 'activity-mark-all', true)
    })
    await t.pending('Tap "Done": the browser returns', 'in review: mobile#2')
  },
}
