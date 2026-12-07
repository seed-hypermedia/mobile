// US-READ-07 Browse a space's documents.
// https://hyper.media/hm/z6MkpVa5nMUR5ZaUEyV1SE48KTNbwTuHRd83RwLgMKc4nGU3/mobile/user-workflows/reading/browse-a-space
import {seeNamed} from './helpers.mjs'

export default {
  id: 'US-READ-07',
  title: "Browse a space's documents",
  story: 'mobile/user-workflows/reading/browse-a-space',
  async run(t) {
    await t.step('On the Seed documentation, tap Directory', async () => {
      await t.tap('bookmark-tile-0')
      await t.expectText('doc-title', 'Hypermedia')
      await t.tap('open-directory')
      await t.see('directory-close')
      await t.see('directory-title')
      await t.see('dir-row-0')
    })
    await t.step('Each row: a title and its kind; the home first, checked as current', async () => {
      await t.expectText('dir-title-0', 'Home')
      await t.expectText('dir-kind-0', 'Document')
      await seeNamed(t, 'Current document')
      await t.see('dir-row-20')
    })
    await t.step('Search "Glossary": the list narrows to matching titles', async () => {
      await t.type('directory-search', 'Glossary')
      await t.expectText('dir-title-0', 'Glossary')
      await t.gone('dir-row-20')
    })
    await t.step('Tap the row: it opens in the same tab; Back returns', async () => {
      await t.tap('dir-row-0')
      await t.gone('directory-list')
      await t.expectText('doc-title', 'Glossary')
      await t.tap('trail-back')
      await t.expectText('doc-title', 'Hypermedia')
    })
    await t.step('Or close: the page stays as it was and the search is cleared', async () => {
      await t.tap('open-directory')
      await t.type('directory-search', 'Agents')
      await t.tap('directory-close')
      await t.expectText('doc-title', 'Hypermedia')
      await t.tap('open-directory')
      await t.expectText('dir-title-0', 'Home')
      await t.see('dir-row-20')
      await t.tap('directory-close')
    })
  },
}
