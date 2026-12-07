// US-READ-06 Keep reading another site in place.
// https://hyper.media/hm/z6MkpVa5nMUR5ZaUEyV1SE48KTNbwTuHRd83RwLgMKc4nGU3/mobile/user-workflows/reading/read-another-site-in-place
import {openSite, reveal} from './helpers.mjs'

export default {
  id: 'US-READ-06',
  title: 'Keep reading another site in place',
  story: 'mobile/user-workflows/reading/read-another-site-in-place',
  async run(t) {
    await t.pending('Search and go: type seed.hyper.media and tap Go', 'in review: mobile#3')
    await t.step('On main: Open site with seed.hyper.media opens it in the same tab', async () => {
      await openSite(t, 'seed.hyper.media', 'Seed Hypermedia')
      await t.expectText('trail-proof', 'Seed · seed.hyper.media')
    })
    await t.pending('The pill reads "Signed · seed.hyper.media"; Page details names the signer', 'in review: mobile#1')
    let title = ''
    await t.step('Follow a link on that site: it opens in the same tab, from seed.hyper.media', async () => {
      await reveal(t, 'embed-card')
      title = await t.text('embed-title')
      await t.tap('embed-card')
      await t.expectText('doc-title', title)
      await t.expectText('trail-proof', 'Seed · seed.hyper.media')
    })
    await t.step('Open the Directory: it lists seed.hyper.media\'s documents', async () => {
      await t.tap('open-directory')
      await t.see('dir-row-0')
      await t.expectText('directory-title', 'Seed Hypermedia')
      await t.tap('directory-close')
      await t.expectText('doc-title', title)
    })
    await t.step('Tap a face in the byline: the profile, as that site knows it', async () => {
      await t.tap('doc-author-0')
      await t.see('author-name')
      await t.back()
      await t.expectText('doc-title', title)
    })
    await t.step('Tap Discussion: the discussion is read from that site', async () => {
      await t.tap('open-discussion')
      await t.see('all-title')
      await t.back()
      await t.expectText('doc-title', title)
    })
    await t.step('Back steps through the tab, each page keeping its site', async () => {
      await t.tap('trail-back')
      await t.expectText('doc-title', 'Seed Hypermedia')
      await t.expectText('trail-proof', 'Seed · seed.hyper.media')
      await t.tap('trail-back')
      await t.expectText('start-title', 'New tab')
    })
  },
}
