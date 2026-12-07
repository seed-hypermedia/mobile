// US-READ-18 See who signed a page.
// https://hyper.media/hm/z6MkpVa5nMUR5ZaUEyV1SE48KTNbwTuHRd83RwLgMKc4nGU3/mobile/user-workflows/reading/see-who-signed-a-page
export default {
  id: 'US-READ-18',
  title: 'See who signed a page',
  story: 'mobile/user-workflows/reading/see-who-signed-a-page',
  async run(t) {
    await t.step('On main the pill reads "Seed · hyper.media"', async () => {
      await t.tap('bookmark-tile-0')
      await t.expectText('doc-title', 'Hypermedia')
      await t.expectText('trail-title', 'Hypermedia')
      await t.expectText('trail-proof', 'Seed · hyper.media')
    })
    await t.pending('The pill: a checkmark and "Signed · hyper.media · v4"', 'in review: mobile#1')
    await t.pending('Tap the pill: Page details opens', 'in review: mobile#1')
    await t.pending('Signed by, Address, Version, Cited by, Comments', 'in review: mobile#1')
    await t.pending('History: version chips, the shown one tinted', 'in review: mobile#1')
    await t.pending('Tap "v9": that version opens; Back returns to v4', 'in review: mobile#1')
    await t.pending('"Pin version" copies the link to this version', 'in review: mobile#1')
    await t.pending('Done: the page is as you left it', 'in review: mobile#1')
  },
}
