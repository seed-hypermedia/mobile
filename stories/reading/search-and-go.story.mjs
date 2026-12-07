// US-READ-17 Search and go.
// https://hyper.media/hm/z6MkpVa5nMUR5ZaUEyV1SE48KTNbwTuHRd83RwLgMKc4nGU3/mobile/user-workflows/reading/search-and-go
export default {
  id: 'US-READ-17',
  title: 'Search and go',
  story: 'mobile/user-workflows/reading/search-and-go',
  async run(t) {
    await t.pending('Tap the address pill: Search and go opens with the field focused', 'in review: mobile#3')
    await t.pending('Type "hypermedia protocol": Bookmarks, Seed network, Ask and web rows', 'in review: mobile#3')
    await t.pending('Tap a Seed network row: the page opens in the same tab', 'in review: mobile#3')
    await t.pending('Or press Go: the first bookmark row, else the first network result', 'in review: mobile#3')
    await t.step('On main the address pill opens the older Open site sheet', async () => {
      await t.tap('trail-address')
      await t.see('site-url')
      await t.see('site-url-open')
      await t.tap('open-site-cancel')
      await t.expectText('start-title', 'New tab')
    })
  },
}
