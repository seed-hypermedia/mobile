// US-READ-19 See what changed since I looked.
// https://hyper.media/hm/z6MkpVa5nMUR5ZaUEyV1SE48KTNbwTuHRd83RwLgMKc4nGU3/mobile/user-workflows/reading/changed-since-i-looked
// The fixture server's bookmark-fixture has one comment newer than the moment it is saved.
import {DOCS} from './helpers.mjs'

export default {
  id: 'US-READ-19',
  title: 'See what changed since I looked',
  story: 'mobile/user-workflows/reading/changed-since-i-looked',
  url: '/me/server',
  async run(t) {
    await t.step('Setup: read from the test server and bookmark a page that then changes', async () => {
      await t.type('me-server-input', 'http://localhost:4790')
      await t.tap('me-server-connect')
      await t.tap('tab-read')
      await t.tap('open-site')
      await t.type('site-url', `hm://${DOCS}/bookmark-fixture`)
      await t.tap('site-url-open')
      await t.expectText('doc-title', 'Latest fixture')
      await t.tap('bookmark-star')
    })
    await t.step('Open Start: the changed tile has a "1 new" badge', async () => {
      await t.tap('trail-back')
      await t.expectText('start-title', 'New tab')
      await t.expectText('bookmark-tile-0-title', 'Latest fixture')
      await t.expectText('bookmark-tile-0-count', '1 new')
    })
    await t.pending('"Changed since you looked": one row per changed bookmark', 'in review: mobile#5')
    await t.pending('Tap a row: its exact address opens and counts as seen', 'in review: mobile#5')
    await t.pending('Back: the row is gone, "Nothing new since you looked."', 'in review: mobile#5')
  },
}
