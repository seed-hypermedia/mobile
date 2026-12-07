// US-READ-15 Read apps and agents as pages.
// https://hyper.media/hm/z6MkpVa5nMUR5ZaUEyV1SE48KTNbwTuHRd83RwLgMKc4nGU3/mobile/user-workflows/reading/apps-agents-as-pages
import {TEAM, deepLink, openSite} from './helpers.mjs'

export default {
  id: 'US-READ-15',
  title: 'Read apps and agents as pages',
  story: 'mobile/user-workflows/reading/apps-agents-as-pages',
  async run(t) {
    await t.step('In a space with an app and an agent, open the Directory: "Clerk", an Agent', async () => {
      await openSite(t, `https://hyper.media/hm/${TEAM}/projects`, 'Projects')
      await t.tap('open-directory')
      await t.type('directory-search', 'Clerk')
      await t.expectText('dir-title-0', 'Clerk')
      await t.expectText('dir-kind-0', 'Agent')
    })
    await t.step('Tap it: the agent\'s publication opens as a page; nothing runs', async () => {
      await t.tap('dir-row-0')
      await t.expectText('doc-title', 'Clerk')
      await t.see('doc-content')
      await t.gone('agents-transcript')
    })
    await t.step('Bookmark it: it is listed under Docs', async () => {
      await t.tap('bookmark-star')
      await t.tap('trail-back')
      await t.tap('trail-back')
      await t.tap('bookmarks-all')
      await t.tap('bookmarks-filter-docs')
      await t.expectText('bookmark-row-0-title', 'Clerk')
      await t.tap('bookmarks-back')
    })
    await t.step('The App reads as a page; its /:app/pages address opens the Pages list', async () => {
      await t.tap('trail-forward')
      await t.expectText('doc-title', 'Projects')
      await t.tap('open-directory')
      await t.type('directory-search', 'CRM')
      await t.expectText('dir-kind-0', 'App')
      await t.tap('dir-row-0')
      await t.expectText('doc-title', 'CRM')
      await deepLink(t, `hm://${TEAM}/crm/:app/pages`)
      await t.expectText('app-pages-title', 'Pages')
    })
    await t.pending('The page says it is an App or an Agent and that launch is not available', 'in review: mobile#6')
    await t.pending('"Chat" or "Open app", naming the identity first', 'designed, not built')
    await t.pending('Back from the chat or app returns to the publication', 'designed, not built')
  },
}
