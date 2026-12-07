// US-APP-01 Feels like an iPhone app.
// https://hyper.media/hm/z6MkpVa5nMUR5ZaUEyV1SE48KTNbwTuHRd83RwLgMKc4nGU3/mobile/user-workflows/experience/feels-like-an-iphone-app
// A fresh install on Start, reading public hyper.media documents. No identity is created.
import {expectDisabled, scroll, seeText, openAddress} from '../agents/fixture.mjs'

export default {
  id: 'US-APP-01',
  title: 'Feels like an iPhone app',
  story: 'mobile/user-workflows/experience/feels-like-an-iphone-app',
  async run(t) {
    await t.step('The toolbar: identity, address, tabs; Back, Forward, Share, Ask', async () => {
      await t.see('trail-identity')
      await t.expectText('trail-address', 'Search or enter address')
      await t.expectText('trail-tabs', '1')
      await expectDisabled(t, 'trail-back', true)
      await expectDisabled(t, 'trail-forward', true)
      await expectDisabled(t, 'trail-share', true)
      await t.see('trail-ask')
    })
    await t.pending('No tab bar under the toolbar', 'in review: mobile#2')
    await t.step('The large title "New tab", with the bell', async () => {
      await t.expectText('start-title', 'New tab')
      await seeText(t, 'Inbox')
    })
    await t.pending('A search symbol in place of "Open site"', 'in review: mobile#3')
    await t.step('Open a page in the same tab: its own heavy title', async () => {
      await openAddress(t, 'https://hyper.media/protocol/documents')
      await t.expectText('doc-title', 'Documents')
      await t.expectText('trail-tabs', '1')
    })
    await t.pending('Tap a link in the page, then Back', 'the story driver cannot tap a link inside text')
    await t.step('Scroll down: row 2 folds away; scroll up: it returns', async () => {
      await scroll(t, 'doc-content', 400)
      await scroll(t, 'doc-content', 400)
      await t.gone('trail-back')
      await t.see('trail-address')
      await scroll(t, 'doc-content', -150)
      await t.see('trail-back')
    })
    await t.step('Pull the page down: it stays on screen while it reloads', async () => {
      await scroll(t, 'doc-content', -3000)
      await scroll(t, 'doc-content', -600)
      await t.expectText('doc-title', 'Documents')
    })
    await t.step('A task opens as a sheet: "New identity", "Create" dimmed; Cancel', async () => {
      await t.tap('trail-identity')
      await t.tap('me-create')
      await seeText(t, 'New identity')
      await expectDisabled(t, 'me-create-save', true)
      await t.tap('me-create-cancel')
      await t.see('me-list')
    })
    await t.pending('The Identity sheet with "Done" and the title "Identity"', 'in review: mobile#2')
    await t.pending('Swipe an identity row to remove it and answer the alert', 'the story driver cannot swipe a row')
    await t.step('Share in the toolbar is on for a page, dimmed on Start', async () => {
      await t.tap('tab-read')
      await expectDisabled(t, 'trail-share', false)
    })
    await t.pending('Page details opens from the address', 'in review: mobile#1')
    await t.pending('Identity, Inbox and Agents rise as iOS sheets', 'designed, not built')
    await t.step('Tabs like Safari: "Browser tabs", "New tab", the count reads 2', async () => {
      await t.tap('trail-tabs')
      await seeText(t, 'Browser tabs')
      await t.tap('trail-new')
      await t.expectText('start-title', 'New tab')
      await t.expectText('trail-tabs', '2')
    })
    await t.step('A web page keeps the same toolbar: "Web page · not signed"', async () => {
      await openAddress(t, 'https://example.com', {browse: true})
      await t.expectText('trail-proof', 'Web page · not signed')
      await t.see('trail-ask')
    })
  },
}
