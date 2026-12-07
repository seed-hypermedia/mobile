// US-READ-16 Bookmark any address.
// https://hyper.media/hm/z6MkpVa5nMUR5ZaUEyV1SE48KTNbwTuHRd83RwLgMKc4nGU3/mobile/user-workflows/reading/bookmark-any-address
import {label, openSite} from './helpers.mjs'

export default {
  id: 'US-READ-16',
  title: 'Bookmark any address',
  story: 'mobile/user-workflows/reading/bookmark-any-address',
  async run(t) {
    await t.step('On the Glossary, tap the star in the bar', async () => {
      await openSite(t, 'https://hyper.media/glossary', 'Glossary')
      t.check((await label(t, 'bookmark-star')) === 'Bookmark', 'the star reads "Bookmark"')
      await t.tap('bookmark-star')
    })
    await t.step('Back to Start: the page is the first tile in Bookmarks', async () => {
      await t.tap('trail-back')
      await t.expectText('start-title', 'New tab')
      await t.expectText('bookmark-tile-0-title', 'Glossary')
    })
    await t.step('Tap the tile: the same address opens in this tab', async () => {
      await t.tap('bookmark-tile-0')
      await t.expectText('doc-title', 'Glossary')
      await t.tap('trail-back')
    })
    await t.step('All bookmarks: Back, the title, the filters and one row per bookmark', async () => {
      await t.tap('bookmarks-all')
      await t.expectText('bookmarks-title', 'Bookmarks')
      await t.see('bookmarks-back')
      for (const f of ['all', 'docs', 'people', 'comments', 'agents', 'web']) await t.see(`bookmarks-filter-${f}`)
      await t.expectText('bookmark-row-0-title', 'Glossary')
      await t.expectText('bookmark-row-0-detail', /^Document · /)
      await t.expectText('bookmark-row-1-example', 'Example')
    })
    await t.step('Filter Web: none here, "Show all" brings them back', async () => {
      await t.tap('bookmarks-filter-web')
      await t.see('bookmarks-filter-empty')
      await t.tap('bookmarks-show-all')
      await t.expectText('bookmark-row-0-title', 'Glossary')
    })
    await t.step('Press and hold a row, "Remove bookmark": it is gone', async () => {
      await t.session.tap('bookmark-row-0', {contextmenu: true})
      await t.settle()
      await t.pause(900)
      await t.tap('bookmark-list-remove')
      await t.expectText('bookmark-row-0-title', 'Seed documentation')
    })
  },
}
