// US-READ-14 Read every Seed address without loss.
// https://hyper.media/hm/z6MkpVa5nMUR5ZaUEyV1SE48KTNbwTuHRd83RwLgMKc4nGU3/mobile/user-workflows/reading/every-seed-address
import {DOCS, takeShare} from './helpers.mjs'

// The Glossary at one fixed version, narrowed to its second paragraph.
const ADDRESS = `hm://${DOCS}/glossary?v=bafyreibdob3gjcqnal5ogfz62jntjkq4wkwkqsjahsuffx2qctqn2me6dq#rRU2ox4F`

async function onlyThatBlock(t) {
  await t.expectText('doc-title', 'Glossary')
  await t.see('block-0')
  await t.gone('block-1')
  await t.gone('doc-error')
}

export default {
  id: 'US-READ-14',
  title: 'Read every Seed address without loss',
  story: 'mobile/user-workflows/reading/every-seed-address',
  async run(t) {
    await t.pending('Paste a pinned block address in Search and go: "Seed address · opens exactly"', 'in review: mobile#3')
    await t.step('Open it (on main: Open site): only that block, at that version', async () => {
      await t.tap('open-site')
      await t.type('site-url', ADDRESS)
      await t.tap('site-url-open')
      await onlyThatBlock(t)
    })
    await t.pending('The pill names the version; Page details shows "3 of 9"', 'in review: mobile#1')
    await t.step('Share: the address exactly as opened, version and block included', async () => {
      await t.tap('trail-share')
      const shared = await takeShare(t, 'cancel')
      t.check(shared.text === ADDRESS, `shared ${JSON.stringify(shared)}`)
    })
    await t.step('Bookmark it, then reopen it from Start: the same block, same version', async () => {
      await t.tap('bookmark-star')
      await t.tap('trail-back')
      await t.expectText('start-title', 'New tab')
      await t.expectText('bookmark-tile-0-title', 'Glossary')
      await t.tap('bookmark-tile-0')
      await onlyThatBlock(t)
    })
    await t.step('Back and Forward keep it exact', async () => {
      await t.tap('trail-back')
      await t.expectText('start-title', 'New tab')
      await t.tap('trail-forward')
      await onlyThatBlock(t)
    })
  },
}
