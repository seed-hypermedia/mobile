// US-ID-10 Know who signs what I post.
// https://hyper.media/hm/z6MkpVa5nMUR5ZaUEyV1SE48KTNbwTuHRd83RwLgMKc4nGU3/mobile/user-workflows/identity/know-who-signs
// Posts on dev.hyper.media, never hyper.media, with the throwaway BIP39 test vector "letter advice cage …"; the second identity is the "abandon … about" vector.
import {ABANDON, LETTER_ADVICE, importIdentity, useDevServer, see, tapNamed} from './steps.mjs'

export default {
  id: 'US-ID-10',
  title: 'Know who signs what I post',
  story: 'mobile/user-workflows/identity/know-who-signs',
  async run(t) {
    let name = ''
    const comment = `Story run: signed by the identity named in "Commenting as" (${new Date().toISOString()}).`
    await t.step('Start on dev.hyper.media with two identities', async () => {
      await useDevServer(t)
      await importIdentity(t, ABANDON, 'alice')
      await importIdentity(t, LETTER_ADVICE, 'signer', null)
      name = await t.text('me-current-name')
      await t.tap('tab-read')
    })
    await t.step('Glance at the identity button: it names the signer', async () => {
      await see(t, `Identity: ${name}`)
    })
    await t.pending('The Identity sheet says "Signs your comments, edits and bookmarks"', 'in review: mobile#2')
    await t.step('On main the Me tab shows who is current', async () => {
      await t.tap('trail-identity')
      await t.expectText('me-current-name', name)
      await t.expectText('me-current-id', /· current$/)
      await t.tap('tab-read')
    })
    await t.pending('Page details shows "Signed by", "Address" and "Version"', 'in review: mobile#1')
    await t.step('Open a page and tap "Add a comment": "Commenting as …"', async () => {
      await t.tap('open-site')
      await t.type('site-url', 'https://dev.hyper.media')
      await t.tap('site-url-open')
      await t.tap('discussion-add')
      await t.expectText('compose-as', `Commenting as ${name}`)
      await t.see('compose-text')
    })
    await t.step('Tap "Post": signed on this phone and published at once', async () => {
      await t.type('compose-text', comment)
      await t.tap('compose-post')
      await t.expectText('thread-root', comment)
    })
    await t.step('Edit profile says where it is published', async () => {
      await t.tap('tab-me')
      await t.tap('me-current')
      await t.tap('me-identity-edit-profile')
      await see(t, 'profile-form', 15000)
      await see(t, 'Published on dev.hyper.media. Visible to everyone.')
    })
    await t.step('Tap "Save": signed and published, "Profile updated"', async () => {
      await t.type('profile-summary', `Signed from a story run at ${new Date().toISOString()}.`)
      await t.tap('profile-save')
      await see(t, 'profile-success', 20000)
    })
  },
}
