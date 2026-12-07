// US-READ-02 Read a document.
// https://hyper.media/hm/z6MkpVa5nMUR5ZaUEyV1SE48KTNbwTuHRd83RwLgMKc4nGU3/mobile/user-workflows/reading/read-a-document
import {reveal, scroll} from './helpers.mjs'

export default {
  id: 'US-READ-02',
  title: 'Read a document',
  story: 'mobile/user-workflows/reading/read-a-document',
  async run(t) {
    await t.step('Start: tap the Seed documentation bookmark', async () => {
      await t.expectText('start-title', 'New tab')
      await t.expectText('bookmark-tile-0-title', 'Seed documentation')
      await t.tap('bookmark-tile-0')
      await t.expectText('doc-title', 'Hypermedia')
      await t.gone('start-title')
    })
    await t.pending('The address pill reads "Signed · hyper.media · v4"', 'in review: mobile#1')
    await t.pending('The site name sits in the bar, the title large below', 'in review: mobile#4')
    await t.pending('Summary, then one byline row with faces, version and age', 'in review: mobile#4')
    await t.step('Scroll the body: text, lists and embeds', async () => {
      await t.see('block-0')
      await t.see('block-2')
      await scroll(t, 400)
      await t.see('embed-card')
    })
    await t.pending('Cite counts and margin notes on paragraphs', 'in review: mobile#4')
    await t.step('Scroll on: row 2 of the toolbar folds, row 1 stays', async () => {
      await scroll(t, 300)
      await t.gone('trail-back')
      await t.see('trail-address')
      await t.see('trail-tabs')
      await scroll(t, -150)
      await t.see('trail-back')
    })
    await t.step('Reach the end: the discussion', async () => {
      await reveal(t, 'doc-discussion-slot')
      await t.expectText('discussion-count', /\d+ comments?/)
    })
    await t.step('A page with "In this space" lists its child documents', async () => {
      await t.session.type('app', '/d/z6MkgisVMELvqnsCo3dYmtVpy8PiqPGMVwfAyBWFn84vebq4')
      await t.settle()
      await t.see('doc-title')
      await reveal(t, 'doc-children')
      await t.see('child-0')
    })
    // The media row is a link to an outside https address: iOS hands it to Safari, which the recording cannot show.
    await t.pending('Tap a media row: a video, file or web embed opens its address', 'opens outside the app; the runner cannot see it')
  },
}
