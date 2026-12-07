// US-ID-09 Browse without an identity.
// https://hyper.media/hm/z6MkpVa5nMUR5ZaUEyV1SE48KTNbwTuHRd83RwLgMKc4nGU3/mobile/user-workflows/identity/browse-without-an-identity
// Reads public hyper.media documents through the fixture server's read-only proxy; nothing is signed or posted.
import {see, tapNamed} from './steps.mjs'

export default {
  id: 'US-ID-09',
  title: 'Browse without an identity',
  story: 'mobile/user-workflows/identity/browse-without-an-identity',
  async run(t) {
    await t.step('Open the app: "New tab", the identity button reads "none"', async () => {
      await t.expectText('start-title', 'New tab')
      await see(t, 'Identity: none, read only')
    })
    await t.pending('Go anywhere from the address pill ("Search or enter address")', 'in review: mobile#3')
    await t.step('Go anywhere: open hyper.media through "Open site"', async () => {
      await t.tap('open-site')
      await t.type('site-url', 'https://hyper.media')
      await t.tap('site-url-open')
      await t.expectText('doc-title', 'Hypermedia')
    })
    await t.step('Bookmark it and read its Discussion: nothing asks for an identity', async () => {
      await t.tap('bookmark-star')
      await t.tap('open-discussion')
      await see(t, 'all-title')
      await see(t, 'all-thread-0')
      await t.back()
      await t.expectText('doc-title', 'Hypermedia')
    })
    await t.pending('The Identity sheet shows "No identity" checked, then "Done"', 'in review: mobile#2')
    await t.step('On main the Me tab says "No identity yet"', async () => {
      await t.tap('tab-me')
      await see(t, 'me-empty')
      await see(t, 'Create one to comment and talk to agents, or import one you already have.')
    })
  },
}
