// US-READ-04 Open a Seed site by its address.
// https://hyper.media/hm/z6MkpVa5nMUR5ZaUEyV1SE48KTNbwTuHRd83RwLgMKc4nGU3/mobile/user-workflows/reading/open-seed-site
export default {
  id: 'US-READ-04',
  title: 'Open a Seed site by its address',
  story: 'mobile/user-workflows/reading/open-seed-site',
  async run(t) {
    await t.pending('Tap the address pill: Search and go slides up', 'in review: mobile#3')
    await t.pending('Type seed.hyper.media: a "Go to" group with two rows', 'in review: mobile#3')
    await t.pending('Tap Go: the row reads "Opening…" and the sheet closes', 'in review: mobile#3')
    await t.step('On main: "Open site" opens the Open site sheet; Cancel leaves Start as it was', async () => {
      await t.tap('open-site')
      await t.see('site-url')
      await t.tap('open-site-cancel')
      await t.expectText('start-title', 'New tab')
    })
    await t.step('Open site: type seed.hyper.media and tap Open', async () => {
      await t.tap('open-site')
      await t.type('site-url', 'seed.hyper.media')
      await t.tap('site-url-open')
      await t.gone('site-url')
    })
    await t.step('The site\'s home opens; the pill shows its title and green host', async () => {
      await t.expectText('doc-title', 'Seed Hypermedia')
      await t.see('block-0')
      await t.expectText('trail-title', 'Seed Hypermedia')
      await t.expectText('trail-proof', 'Seed · seed.hyper.media')
    })
    await t.pending('The proof line reads "Signed · seed.hyper.media · v12"', 'in review: mobile#1')
    await t.step('Back returns to Start', async () => {
      await t.tap('trail-back')
      await t.expectText('start-title', 'New tab')
    })
  },
}
