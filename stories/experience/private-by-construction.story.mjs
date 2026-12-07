// US-APP-09 Private by construction.
// https://hyper.media/hm/z6MkpVa5nMUR5ZaUEyV1SE48KTNbwTuHRd83RwLgMKc4nGU3/mobile/user-workflows/experience/private-by-construction
// A fresh install. Identities are created on the device or imported from the fixed test key; nothing is published.
// The "remote plain HTTP" agent server is a TEST-NET address (192.0.2.1) that nothing answers.
import {TEST_KEY_2, TEST_WORDS, answerAlert, seeText, tapLive, typeLive, openAddress} from '../agents/fixture.mjs'

export default {
  id: 'US-APP-09',
  title: 'Private by construction',
  story: 'mobile/user-workflows/experience/private-by-construction',
  async run(t) {
    await t.step('Start read only: "Identity: none, read only"', async () => {
      await seeText(t, 'Identity: none, read only')
    })
    await t.pending('The Identity sheet\'s "No identity" row is checked: "Read only. Nothing is signed."', 'in review: mobile#2')
    await t.pending('Search and go never searches a pasted address', 'in review: mobile#3')
    await t.step('A web page loads in its own frame: "Web page · not signed"', async () => {
      await openAddress(t, 'https://example.com', {browse: true})
      await t.see('web-frame')
      await t.expectText('trail-proof', 'Web page · not signed')
    })
    await t.pending('A one-line notice that the page cannot see my identity', 'designed, not built')
    await t.pending('Page details: "Signer" "Not signed" for a web page', 'in review: mobile#1')
    await t.step('Create an identity on the device: 12 words to keep private', async () => {
      await t.tap('trail-identity')
      await seeText(t, 'Keys stay on this device, in the Keychain.')
      await t.tap('me-create')
      await t.see('me-word-12', 15000)
      await seeText(t, 'Write these 12 words down and keep them private. They are the only way to restore this identity on another device.')
      await t.tap('me-create-cancel')
    })
    await t.step('(For the video, the test-vector identity "alice" instead)', async () => {
      await t.tap('me-import')
      await t.type('me-import-text', TEST_WORDS)
      await t.type('me-import-name', 'alice')
      await t.tap('me-import-save')
      await t.expectText('me-current-name', 'alice')
    })
    await t.step('Comments are signed on the device: "Commenting as alice"', async () => {
      await t.tap('tab-read')
      await t.tap('trail-tabs')
      await t.tap('trail-new')
      await openAddress(t, 'https://hyper.media/protocol/documents')
      await t.tap('discussion-add')
      await t.expectText('compose-as', 'Commenting as alice')
      await t.tap('compose-cancel')
    })
    await t.pending('Post signs and publishes at once', 'not run: it would publish to hyper.media')
    await t.step('Reveal the key only on purpose', async () => {
      await t.tap('tab-me')
      await t.tap('me-current')
      await t.tap('me-export')
      await seeText(t, 'The export is your unencrypted private key. Keep it somewhere safe and never share it with anyone you don’t trust.')
      await answerAlert(t, 'Reveal the private key?', 'Reveal')
      await t.see('me-export-text')
      await t.expectText('me-export-copy', 'Copy')
      await t.expectText('me-export-share', 'Share…')
      await t.tap('me-export-hide')
      await t.gone('me-export-text')
    })
    await t.step('A provider key is refused over remote plain HTTP', async () => {
      await t.tap('tab-agents')
      await t.tap('agents-server')
      await t.type('agents-server-input', 'http://192.0.2.1')
      await t.tap('agents-server-save')
      await t.tap('agents-providers')
      await seeText(t, 'This server uses remote HTTP. Use HTTPS before sending an API key.')
      const save = (await t.session.tree()).nodes.find((n) => !n.inactive && n.props.testId === 'agents-provider-save')
      t.check(!!save?.props.disabled, '"Save provider" is not dimmed')
      // No key is typed: iOS would offer to save it as a password and cover the app.
      await t.tap('agents-providers-close')
    })
    await t.step('Bookmarks belong to one identity', async () => {
      await tapLive(t, 'tab-read')
      await tapLive(t, 'trail-tabs')
      await tapLive(t, 'trail-new')
      await openAddress(t, 'https://hyper.media/protocol/documents')
      await t.expectText('doc-title', 'Documents')
      await tapLive(t, 'bookmark-star')
      await seeText(t, 'Remove bookmark')
      await tapLive(t, 'tab-me')
      await t.back()
      await tapLive(t, 'me-import')
      await typeLive(t, 'me-import-text', TEST_KEY_2)
      await typeLive(t, 'me-import-name', 'bob')
      await tapLive(t, 'me-import-save')
      await t.expectText('me-current-name', 'bob')
      await tapLive(t, 'tab-read')
      await tapLive(t, 'trail-tabs')
      await tapLive(t, 'trail-new')
      await tapLive(t, 'bookmarks-all')
      const {nodes} = await t.session.tree()
      t.check(!nodes.some((n) => !n.inactive && n.props.text === 'Documents'), "alice's bookmark shows for bob")
    })
    await t.pending('Relaunch: still not there', 'a story run cannot relaunch the app')
  },
}
