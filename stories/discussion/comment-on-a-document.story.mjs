// US-DISC-03 Comment on a document.
// https://hyper.media/hm/z6MkpVa5nMUR5ZaUEyV1SE48KTNbwTuHRd83RwLgMKc4nGU3/mobile/user-workflows/discussion/comment-on-a-document
// Posts on dev.hyper.media, never hyper.media, with the throwaway BIP39 test vector "legal winner …" the repo's
// discussion tests use.
import {LEGAL_WINNER, importIdentity, useDevServer, see, tapNamed} from '../identity/steps.mjs'

export default {
  id: 'US-DISC-03',
  title: 'Comment on a document',
  story: 'mobile/user-workflows/discussion/comment-on-a-document',
  async run(t) {
    let name = ''
    let before = 0
    const count = async () => Number((await t.text('discussion-count')).match(/\d+/)?.[0] ?? 0)
    const comment = `A story-run comment (${new Date().toISOString()}).`
    await t.step('Start on a dev.hyper.media page with an identity', async () => {
      await useDevServer(t)
      await importIdentity(t, LEGAL_WINNER, 'tester', null)
      name = await t.text('me-current-name')
      await t.tap('tab-read')
      await t.tap('open-site')
      await t.type('site-url', 'https://dev.hyper.media')
      await t.tap('site-url-open')
      await see(t, 'doc-title')
    })
    await t.step('Scroll to the end: "Discussion" and "Add a comment"', async () => {
      await see(t, 'discussion')
      before = await count()
      await see(t, 'Add a comment')
    })
    await t.step('Tap "Add a comment": "New comment" rises', async () => {
      await t.tap('discussion-add')
      await t.expectText('compose-title', 'New comment')
      await see(t, 'compose-cancel')
      await see(t, 'compose-post')
    })
    await t.step('Check "Commenting as"', async () => {
      await t.expectText('compose-as', `Commenting as ${name}`)
    })
    await t.step('Type the comment', async () => {
      await t.see('compose-text')
      await t.type('compose-text', comment)
    })
    await t.step('Tap "Post": signed on this phone and published', async () => {
      await t.tap('compose-post')
    })
    await t.step('The thread opens with my comment as its root', async () => {
      await t.expectText('thread-root', comment)
      await t.expectText('thread-count', 'No replies yet.')
      await see(t, 'reply-composer')
    })
    await t.step('Go back: the page\'s Discussion includes it', async () => {
      await t.back()
      await see(t, 'doc-title')
      t.check((await count()) > before, `the Discussion count did not go up from ${before}`)
    })
  },
}
