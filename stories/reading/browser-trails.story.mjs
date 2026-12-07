// US-READ-13 Browse with trails and tabs.
// https://hyper.media/hm/z6MkpVa5nMUR5ZaUEyV1SE48KTNbwTuHRd83RwLgMKc4nGU3/mobile/user-workflows/reading/browser-trails
import {disabled, label, openSite, seeNamed, tabIds} from './helpers.mjs'

export default {
  id: 'US-READ-13',
  title: 'Browse with trails and tabs',
  story: 'mobile/user-workflows/reading/browser-trails',
  async run(t) {
    await t.step('Open Seed: Start, bookmarks and the toolbar', async () => {
      await t.expectText('start-title', 'New tab')
      await t.see('start-inbox')
      await t.see('open-site')
      await t.see('bookmarks-grid')
      t.check((await label(t, 'trail-identity')) === 'Identity: none, read only', 'identity button')
      t.check((await label(t, 'trail-address')) === 'Search or enter address', 'address pill')
      t.check((await label(t, 'trail-tabs')) === 'Tabs, 1 open', 'tabs button')
      for (const id of ['trail-back', 'trail-forward', 'trail-share']) t.check(await disabled(t, id), `${id} should be disabled`)
      t.check(!(await disabled(t, 'trail-ask')), 'Ask an agent should be enabled')
    })
    await t.pending('Search and go: type hyper.media, tap Go', 'in review: mobile#3')
    await t.step('On main: Open site with hyper.media; Back becomes active', async () => {
      await openSite(t, 'hyper.media', 'Hypermedia')
      await t.expectText('trail-proof', 'Seed · hyper.media')
      t.check(!(await disabled(t, 'trail-back')), 'Back should be active')
    })
    await t.pending('The pill reads "Signed · hyper.media · v14"', 'in review: mobile#1')
    await t.step('Open a web page in the same tab: example.org, browsed as a web page', async () => {
      await t.tap('open-site')
      await t.type('site-url', 'https://example.org')
      await t.tap('site-url-browse')
      await t.see('web-origin', 15000)
      await t.see('web-reload')
      await t.expectText('trail-proof', 'Web page · not signed')
    })
    await t.pending('Links inside the web page add steps to the trail', 'the runner cannot tap inside a web page on iOS yet')
    await t.step('Open a second Seed site, seed.hyper.media, from the address pill', async () => {
      await t.tap('trail-address')
      await t.type('site-url', 'seed.hyper.media')
      await t.tap('site-url-open')
      await t.expectText('doc-title', 'Seed Hypermedia')
    })
    await t.step('Back: the web page, then the first Seed page; Forward goes the other way', async () => {
      await t.tap('trail-back')
      await t.see('web-origin')
      await t.tap('trail-back')
      await t.expectText('doc-title', 'Hypermedia')
      await t.tap('trail-forward')
      await t.see('web-origin')
      await t.tap('trail-forward')
      await t.expectText('doc-title', 'Seed Hypermedia')
    })
    let first = ''
    await t.step('Open the tabs: "Browser tabs", New tab, one card per tab', async () => {
      await t.tap('trail-tabs')
      await seeNamed(t, 'Browser tabs')
      ;[first] = await tabIds(t)
      await t.expectText(`trail-select-${first}`, 'Selected · Seed Hypermedia')
      await t.see(`trail-close-${first}`)
    })
    await t.step('New tab: a fresh Start, and the tabs button shows 2', async () => {
      await t.tap('trail-new')
      await t.expectText('start-title', 'New tab')
      await t.expectText('trail-tabs', '2')
    })
    await t.step('Switch back: the first tab, on its page', async () => {
      await t.tap('trail-tabs')
      await t.tap(`trail-select-${first}`)
      await t.expectText('doc-title', 'Seed Hypermedia')
      await t.see('trail-back')
    })
    await t.step('Close a tab: the sheet stays, "Reopen closed tab" appears', async () => {
      await t.tap('trail-tabs')
      await t.tap(`trail-close-${first}`)
      await t.gone(`trail-select-${first}`)
      await t.see('trail-undo')
      t.check((await tabIds(t)).length === 1, 'one tab should remain')
    })
    await t.step('Reopen it: it comes back, selected, with its trail', async () => {
      await t.tap('trail-undo')
      await t.expectText('doc-title', 'Seed Hypermedia')
      await t.expectText('trail-tabs', '2')
      await t.tap('trail-back')
      await t.see('web-origin')
    })
    await t.pending('Quit and relaunch: the tabs come back', 'the story runner cannot relaunch the app yet')
  },
}
