// US-READ-03 Follow links between documents.
// https://hyper.media/hm/z6MkpVa5nMUR5ZaUEyV1SE48KTNbwTuHRd83RwLgMKc4nGU3/mobile/user-workflows/reading/follow-links
import {disabled, reveal, tapLinkIn} from './helpers.mjs'

export default {
  id: 'US-READ-03',
  title: 'Follow links between documents',
  story: 'mobile/user-workflows/reading/follow-links',
  async run(t) {
    let cardTitle = ''
    await t.step('Open the Seed documentation, then tap the link "Agents" in the text', async () => {
      await t.tap('bookmark-tile-0')
      await t.expectText('doc-title', 'Hypermedia')
      await tapLinkIn(t, 'block-5')
      await t.expectText('doc-title', 'Seed Agents')
      t.check(!(await disabled(t, 'trail-back')), 'Back should be active after following a link')
    })
    await t.step('Back, then tap an embedded card: it opens the same way', async () => {
      await t.tap('trail-back')
      await t.expectText('doc-title', 'Hypermedia')
      await reveal(t, 'embed-card')
      cardTitle = await t.text('embed-title')
      await t.tap('embed-card')
      await t.expectText('doc-title', cardTitle)
    })
    await t.pending('The address pill shows the new title and its proof line', 'in review: mobile#1')
    await t.step('Tap Back: the earlier page returns', async () => {
      await t.tap('trail-back')
      await t.expectText('doc-title', 'Hypermedia')
    })
    await t.step('Tap Forward: back to the card\'s page; Forward is then disabled', async () => {
      await t.tap('trail-forward')
      await t.expectText('doc-title', cardTitle)
      t.check(await disabled(t, 'trail-forward'), 'Forward should be disabled with nothing ahead')
    })
    await t.step('Back from the first page returns to Start', async () => {
      await t.tap('trail-back')
      await t.expectText('doc-title', 'Hypermedia')
      await t.tap('trail-back')
      await t.expectText('start-title', 'New tab')
    })
  },
}
