// US-DISC-02 Read a thread.
// https://hyper.media/hm/z6MkpVa5nMUR5ZaUEyV1SE48KTNbwTuHRd83RwLgMKc4nGU3/mobile/user-workflows/discussion/read-a-thread
// Reads the public hyper.media home document and its comments through the fixture server's read-only proxy.
import {see, tapNamed} from '../identity/steps.mjs'

export default {
  id: 'US-DISC-02',
  title: 'Read a thread',
  story: 'mobile/user-workflows/discussion/read-a-thread',
  async run(t) {
    await t.step('Find a thread at the end of a page', async () => {
      await t.tap('bookmark-tile-0')
      await t.expectText('doc-title', 'Hypermedia')
      await see(t, 'thread-0')
    })
    await t.step('Tap the thread row: "Thread" is pushed', async () => {
      await t.tap('thread-0')
      await t.expectText('thread-title', 'Thread')
      await see(t, 'thread-root')
    })
    await t.step('The document line names the page', async () => {
      await t.expectText('thread-doc', /Hypermedia/)
    })
    await t.step('Read the first comment and its reply count', async () => {
      await see(t, 'thread-root-when')
      await t.expectText('thread-count', /^(No replies yet\.|1 reply|\d+ replies)$/)
    })
    await t.step('Read the replies under the comment', async () => {
      const count = await t.text('thread-count')
      if (count !== 'No replies yet.') await see(t, 'thread-reply-1')
    })
    await t.pending('Press and hold to select text or "Bookmark"', 'no press-and-hold in the story driver')
    await t.pending('Pull down to reload', 'no pull gesture in the story driver')
    await t.step('Tap the document line: the page opens', async () => {
      await t.tap('thread-doc')
      await see(t, 'doc-title', 20000)
      await t.expectText('doc-title', 'Hypermedia')
    })
  },
}
