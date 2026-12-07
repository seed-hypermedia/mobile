// US-READ-09 See who wrote it.
// https://hyper.media/hm/z6MkpVa5nMUR5ZaUEyV1SE48KTNbwTuHRd83RwLgMKc4nGU3/mobile/user-workflows/reading/see-who-wrote-it
export default {
  id: 'US-READ-09',
  title: 'See who wrote it',
  story: 'mobile/user-workflows/reading/see-who-wrote-it',
  async run(t) {
    await t.step('Open the Seed documentation: its authors under the summary', async () => {
      await t.tap('bookmark-tile-0')
      await t.expectText('doc-title', 'Hypermedia')
      await t.see('doc-author-1')
    })
    await t.pending('One byline row: faces, then "Ana, Mina · v4 · 2 hr. ago"', 'in review: mobile#4')
    await t.step('Tap a face: Profile opens on top of the page', async () => {
      await t.tap('doc-author-1')
      await t.see('author-title')
    })
    await t.step('Read the profile: avatar, name, short ID, documents', async () => {
      await t.expectText('author-name', 'Eric Vicenti')
      await t.expectText('author-title', 'Eric Vicenti')
      await t.see('author-home')
      await t.see('author-doc-0')
    })
    await t.step('Bookmark the person with the star', async () => {
      await t.tap('profile-bookmark-star')
    })
    await t.step('Open their work: a row under Documents opens as a Seed page', async () => {
      const title = await t.text('author-doc-0')
      await t.tap('author-doc-0')
      await t.see('doc-title', 15000)
      t.check(title.length > 0, 'the row has a title')
    })
    await t.step('Back returns to the profile, then to the page you were reading', async () => {
      await t.back()
      await t.see('author-name')
      await t.back()
      await t.expectText('doc-title', 'Hypermedia')
    })
    await t.step('The person is under People in Bookmarks', async () => {
      await t.tap('trail-back')
      await t.tap('bookmarks-all')
      await t.tap('bookmarks-filter-people')
      await t.expectText('bookmark-row-0-title', 'Eric Vicenti')
    })
  },
}
