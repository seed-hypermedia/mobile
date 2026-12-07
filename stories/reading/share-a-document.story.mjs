// US-READ-11 Share a document.
// https://hyper.media/hm/z6MkpVa5nMUR5ZaUEyV1SE48KTNbwTuHRd83RwLgMKc4nGU3/mobile/user-workflows/reading/share-a-document
import {DOCS, takeShare} from './helpers.mjs'

export default {
  id: 'US-READ-11',
  title: 'Share a document',
  story: 'mobile/user-workflows/reading/share-a-document',
  async run(t) {
    await t.step('On the Seed documentation, tap Share in the toolbar', async () => {
      await t.tap('bookmark-tile-0')
      await t.expectText('doc-title', 'Hypermedia')
      await t.tap('trail-share')
    })
    await t.step('The share sheet gets the title and the hm:// address, as text', async () => {
      const shared = await takeShare(t, 'cancel')
      t.check(shared.title === 'Hypermedia', `shared title "${shared.title}"`)
      t.check(shared.text === `hm://${DOCS}` && !shared.url, `shared ${JSON.stringify(shared)}`)
    })
    await t.step('Close the sheet: you are at the same place in the page', async () => {
      await t.expectText('doc-title', 'Hypermedia')
      await t.see('block-0')
    })
    await t.step('A web address is shared as a link', async () => {
      await t.session.type('app', '/d/' + encodeURIComponent('https://hyper.media/glossary'))
      await t.settle()
      await t.expectText('doc-title', 'Glossary')
      await t.tap('trail-share')
      const shared = await takeShare(t, 'cancel')
      t.check(/^https:\/\//.test(shared.url ?? '') && !shared.text, `shared ${JSON.stringify(shared)}`)
    })
  },
}
