// US-READ-10 Refresh and recover.
// https://hyper.media/hm/z6MkpVa5nMUR5ZaUEyV1SE48KTNbwTuHRd83RwLgMKc4nGU3/mobile/user-workflows/reading/refresh-and-recover
import {network, tapLinkIn} from './helpers.mjs'

export default {
  id: 'US-READ-10',
  title: 'Refresh and recover',
  story: 'mobile/user-workflows/reading/refresh-and-recover',
  async run(t) {
    await t.step('Open the Seed documentation', async () => {
      await t.tap('bookmark-tile-0')
      await t.expectText('doc-title', 'Hypermedia')
    })
    await t.pending('Pull the page down: it reloads in place', 'the story runner cannot pull to refresh yet')
    await t.step('The connection drops; tap the link "Agents"', async () => {
      await network(t, 'fail')
      await tapLinkIn(t, 'block-5')
      await t.expectText('doc-title', 'Document')
    })
    await t.step('The failure: a reason, Retry, and the exact address asked for', async () => {
      await t.see('retry')
      await t.expectText('doc-error', /agent$/)
      await t.gone('block-0')
    })
    await t.step('The connection returns; tap Retry: the page shows', async () => {
      await network(t, 'pass')
      await t.tap('retry')
      await t.expectText('doc-title', 'Seed Agents')
      await t.gone('doc-error')
      await t.see('block-0')
    })
    await t.step('Or Back from a failed page: Forward returns to it', async () => {
      await t.tap('trail-back')
      await t.expectText('doc-title', 'Hypermedia')
      await network(t, 'fail')
      await tapLinkIn(t, 'block-16')
      await t.see('retry')
      await t.tap('trail-back')
      await t.expectText('doc-title', 'Hypermedia')
      await network(t, 'pass')
      await t.tap('trail-forward')
      await t.expectText('doc-title', 'Why Hypermedia', )
    })
  },
}
