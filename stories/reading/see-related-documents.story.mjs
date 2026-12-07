// US-READ-08 See related documents.
// https://hyper.media/hm/z6MkpVa5nMUR5ZaUEyV1SE48KTNbwTuHRd83RwLgMKc4nGU3/mobile/user-workflows/reading/see-related-documents
import {reveal} from './helpers.mjs'

export default {
  id: 'US-READ-08',
  title: 'See related documents',
  story: 'mobile/user-workflows/reading/see-related-documents',
  // A hub page with an embed, a card query and child documents.
  url: '/d/z6MkgisVMELvqnsCo3dYmtVpy8PiqPGMVwfAyBWFn84vebq4',
  async run(t) {
    let card = ''
    await t.step('An embedded document is a card: title, summary, faces', async () => {
      await t.see('doc-title', 20000)
      await reveal(t, 'embed-card')
      await t.see('embed-title')
      await t.see('embed-faces')
    })
    await t.step('A query block shows its documents as a card grid', async () => {
      await reveal(t, 'query-block')
      await t.see('query-grid')
      await t.see('query-card-0-faces')
      card = await t.text('query-card-0-title')
    })
    await t.step('Past the body: "In this space" lists child documents', async () => {
      await reveal(t, 'doc-children')
      await t.see('child-0')
      await t.see('child-0-authors')
    })
    let hub = ''
    await t.step('Tap a card: it opens as the next page of the tab', async () => {
      hub = await t.text('doc-title')
      await reveal(t, 'query-card-0')
      await t.tap('query-card-0')
      await t.expectText('doc-title', card)
    })
    await t.step('Back returns to the hub', async () => {
      await t.tap('trail-back')
      await t.expectText('doc-title', hub)
      await t.see('query-card-0')
    })
  },
}
