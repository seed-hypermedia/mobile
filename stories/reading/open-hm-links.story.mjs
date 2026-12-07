// US-READ-05 Open hm:// links from other apps.
// https://hyper.media/hm/z6MkpVa5nMUR5ZaUEyV1SE48KTNbwTuHRd83RwLgMKc4nGU3/mobile/user-workflows/reading/open-hm-links
import {DOCS, deepLink, disabled} from './helpers.mjs'

export default {
  id: 'US-READ-05',
  title: 'Open hm:// links from other apps',
  story: 'mobile/user-workflows/reading/open-hm-links',
  async run(t) {
    await t.step('Seed is open on a page (the Seed documentation)', async () => {
      await t.tap('bookmark-tile-0')
      await t.expectText('doc-title', 'Hypermedia')
    })
    await t.step(`Another app hands Seed hm://…/glossary`, async () => {
      await deepLink(t, `hm://${DOCS}/glossary`)
    })
    await t.step('Seed stays on the browser, in the same tab', async () => {
      await t.see('trail-address')
      await t.expectText('trail-tabs', '1')
    })
    await t.step('The page opens as the next page of that tab', async () => {
      await t.expectText('doc-title', 'Glossary')
      await t.see('block-0')
      await t.gone('doc-error')
      t.check(!(await disabled(t, 'trail-back')), 'Back should lead to the earlier page')
    })
    await t.pending('The pill shows "Signed · hyper.media · v7"; Page details shows the exact address', 'in review: mobile#1')
    await t.step('Back returns to what the tab showed before, then to Start', async () => {
      await t.tap('trail-back')
      await t.expectText('doc-title', 'Hypermedia')
      await t.tap('trail-back')
      await t.expectText('start-title', 'New tab')
    })
  },
}
