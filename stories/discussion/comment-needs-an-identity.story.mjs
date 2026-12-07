// US-DISC-05 Commenting needs an identity.
// https://hyper.media/hm/z6MkpVa5nMUR5ZaUEyV1SE48KTNbwTuHRd83RwLgMKc4nGU3/mobile/user-workflows/discussion/comment-needs-an-identity
// Reads hyper.media through the fixture server's read-only proxy and makes a fresh key; nothing is posted.
import {see, tapNamed} from '../identity/steps.mjs'

export default {
  id: 'US-DISC-05',
  title: 'Commenting needs an identity',
  story: 'mobile/user-workflows/discussion/comment-needs-an-identity',
  async run(t) {
    await t.step('On a page with no identity, tap "Add a comment"', async () => {
      await see(t, 'Identity: none, read only')
      await t.tap('bookmark-tile-0')
      await t.expectText('doc-title', 'Hypermedia')
      await t.tap('discussion-add')
    })
    await t.step('"New comment" asks for an identity, with no "Post"', async () => {
      await t.expectText('compose-title', 'New comment')
      await t.expectText('compose-need-identity', 'Create an identity to reply.')
      await see(t, 'Comments are signed with an identity kept on this device.')
      await t.gone('compose-post')
    })
    await t.step('Tap "Create an identity": new words are made', async () => {
      await t.tap('compose-create-identity')
      await see(t, 'me-word-1')
      await see(t, 'me-word-12')
    })
    await t.step('Create it: name "phone", copy the words, confirm, "Create"', async () => {
      await t.type('me-create-name', 'phone')
      await t.tap('me-words-copy')
      await t.tap('me-create-confirm')
      await t.tap('me-create-save')
      await t.gone('me-create-save')
    })
    await t.step('Back on the comment: "Commenting as phone"', async () => {
      await t.expectText('compose-as', 'Commenting as phone')
      await t.see('compose-text')
      await see(t, 'compose-post')
    })
  },
}
