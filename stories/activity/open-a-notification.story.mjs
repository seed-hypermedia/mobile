// US-ACT-02 Open what a notification is about.
// https://hyper.media/hm/z6MkpVa5nMUR5ZaUEyV1SE48KTNbwTuHRd83RwLgMKc4nGU3/mobile/user-workflows/activity/open-a-notification
// The notify fixture's "thread" scenario: Ana's reply is a comment served only by the local server, which refuses
// every write, so nothing is published anywhere.
import {middayClock, readerOnFixture, seeText, followAppClock} from '../agents/fixture.mjs'

export default {
  id: 'US-ACT-02',
  title: 'Open what a notification is about',
  story: 'mobile/user-workflows/activity/open-a-notification',
  env: middayClock(),
  async run(t) {
    followAppClock(t)
    await t.step('An identity, "Reader", reading a page', async () => {
      await readerOnFixture(t, {scenario: 'thread'})
      await t.tap('tab-read')
      await t.tap('bookmark-tile-0')
      await t.see('doc-title', 15000)
    })
    const page = await t.text('doc-title')
    await t.step('Open the Inbox', async () => {
      await t.tap('tab-activity')
      await t.expectText('activity-unread-count', '2 unread')
    })
    await t.pending('From a page, the Identity sheet\'s "Inbox" opens it over the browser', 'in review: mobile#2')
    await t.step('Tap "Ana replied to you in Hypermedia"', async () => {
      await t.expectText('activity-row-today', /Ana replied to you inHypermedia/)
      await t.tap('activity-row-today')
    })
    await t.step('Read the thread, with the reply field at the bottom', async () => {
      await t.expectText('thread-root', 'Configured server thread')
      await t.see('reply-composer')
      await seeText(t, 'Write a reply…')
    })
    await t.step('Reply: the local server refuses it and the text is kept', async () => {
      await t.type('reply-composer', 'Thanks, Ana')
      await t.tap('reply-send')
      await t.expectText('compose-error', /^The server refused the comment/)
      await t.expectText('reply-composer', 'Thanks, Ana')
    })
    await t.step('Tap back: the page I was reading returns', async () => {
      await t.back()
      await t.expectText('doc-title', page)
    })
    await t.step('Open the Inbox again: the row is read, "1 unread"', async () => {
      await t.tap('tab-activity')
      await t.expectText('activity-unread-count', '1 unread')
      await t.gone('activity-unread-today')
      await t.see('activity-unread-yesterday')
    })
  },
}
