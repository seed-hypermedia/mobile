// US-DISC-01 See the discussion on a document.
// https://hyper.media/hm/z6MkpVa5nMUR5ZaUEyV1SE48KTNbwTuHRd83RwLgMKc4nGU3/mobile/user-workflows/discussion/see-the-discussion
// Reads the public hyper.media home document through the fixture server's read-only proxy.
import {see, tapNamed} from '../identity/steps.mjs'

export default {
  id: 'US-DISC-01',
  title: 'See the discussion on a document',
  story: 'mobile/user-workflows/discussion/see-the-discussion',
  async run(t) {
    await t.step('Open a page with comments: the count is under the byline', async () => {
      await t.tap('bookmark-tile-0')
      await t.expectText('doc-title', 'Hypermedia')
      await t.expectText('doc-comment-count', /^\d+ comments?$/)
    })
    await t.step('The page\'s bar has the Discussion button', async () => {
      await see(t, 'open-discussion')
    })
    await t.pending('Margin notes under quoted paragraphs', 'in review: mobile#4')
    await t.step('Scroll to "Discussion": threads, "See all", "Add a comment"', async () => {
      await see(t, 'discussion')
      await t.expectText('discussion-count', /^\d+ comments?$/)
      await see(t, 'thread-0')
      await see(t, 'thread-2')
      await t.gone('thread-3')
      await t.expectText('discussion-all', /^See all \d+ threads$/)
      await see(t, 'Add a comment')
    })
    await t.step('Tap "See all": every thread, titled with the count', async () => {
      await t.tap('discussion-all')
      await t.expectText('all-title', /^\d+ comments?$/)
      await see(t, 'all-thread-3')
    })
    await t.step('Tap any thread to open it', async () => {
      await t.tap('all-thread-0')
      await see(t, 'comment-thread')
      await see(t, 'thread-root')
    })
  },
}
