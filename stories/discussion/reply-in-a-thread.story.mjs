// US-DISC-04 Reply in a thread.
// https://hyper.media/hm/z6MkpVa5nMUR5ZaUEyV1SE48KTNbwTuHRd83RwLgMKc4nGU3/mobile/user-workflows/discussion/reply-in-a-thread
// Posts on dev.hyper.media, never hyper.media, with the throwaway BIP39 test vector "legal winner …" the repo's
// discussion tests use.
import {LEGAL_WINNER, importIdentity, useDevServer, see, tapNamed} from '../identity/steps.mjs'

export default {
  id: 'US-DISC-04',
  title: 'Reply in a thread',
  story: 'mobile/user-workflows/discussion/reply-in-a-thread',
  async run(t) {
    const at = new Date().toISOString()
    await t.step('Start in a new thread on dev.hyper.media', async () => {
      await useDevServer(t)
      await importIdentity(t, LEGAL_WINNER, 'tester', null)
      await t.tap('tab-read')
      await t.tap('open-site')
      await t.type('site-url', 'https://dev.hyper.media')
      await t.tap('site-url-open')
      await t.tap('discussion-add')
      await t.type('compose-text', `A story-run thread (${at}).`)
      await t.tap('compose-post')
      await t.expectText('thread-root', `A story-run thread (${at}).`)
    })
    await t.step('Tap "Write a reply…"', async () => {
      await see(t, 'reply-composer')
      await see(t, 'Send')
    })
    await t.step('Type and tap send: the reply answers the first comment', async () => {
      await t.type('reply-composer', 'A first reply.')
      await t.tap('reply-send')
      await t.expectText('thread-reply-1', 'A first reply.')
      await t.expectText('reply-composer', '')
      await t.expectText('thread-count', '1 reply')
    })
    await t.step('Tap "Reply" under that reply: "Replying to …"', async () => {
      await t.tap('reply-1')
      await t.expectText('reply-to', /^Replying to .+/)
    })
    await t.step('Send: it appears indented under that reply', async () => {
      await t.type('reply-composer', 'A reply to the reply.')
      await t.tap('reply-send')
      await t.expectText('thread-reply-2', 'A reply to the reply.')
      await t.gone('reply-to')
    })
    await t.step('Change your mind: the close button goes back to the thread', async () => {
      await t.tap('reply-1')
      await see(t, 'reply-to')
      await t.tap('reply-cancel')
      await t.gone('reply-to')
    })
  },
}
