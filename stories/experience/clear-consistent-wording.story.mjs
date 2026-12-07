// US-APP-07 Clear, consistent wording.
// https://hyper.media/hm/z6MkpVa5nMUR5ZaUEyV1SE48KTNbwTuHRd83RwLgMKc4nGU3/mobile/user-workflows/experience/clear-consistent-wording
// Reads each screen's words against the walkthrough. The identity is the BIP39 test vector.
import {TEST_WORDS, answerAlert, seeText, openAddress} from '../agents/fixture.mjs'

export default {
  id: 'US-APP-07',
  title: 'Clear, consistent wording',
  story: 'mobile/user-workflows/experience/clear-consistent-wording',
  async run(t) {
    await t.step('The toolbar on Start: "Search or enter address"', async () => {
      await t.expectText('trail-address', 'Search or enter address')
    })
    await t.step('A Seed page names its title and where it is from', async () => {
      await openAddress(t, 'https://hyper.media/protocol/documents')
      await t.expectText('trail-title', 'Documents')
      await t.expectText('trail-proof', 'Seed · hyper.media')
    })
    await t.pending('The pill says "Signed · hyper.media · v4"', 'in review: mobile#1')
    await t.step('A web page: "Web page · not signed"', async () => {
      await openAddress(t, 'https://example.com', {browse: true})
      await t.expectText('trail-proof', 'Web page · not signed')
    })
    await t.pending('Page details labels each fact in a word or two', 'in review: mobile#1')
    await t.pending('Search and go: "Go to", "Bookmarks", "Seed network", "Ask"', 'in review: mobile#3')
    await t.pending('The byline reads "Authors · v4 · 2 hr. ago"', 'in review: mobile#4')
    await t.step('Start marks example bookmarks "Example"', async () => {
      await t.tap('trail-tabs')
      await t.tap('trail-new')
      await t.expectText('bookmark-tile-0-example', 'Example')
    })
    await t.pending('"Changed since you looked" on Start', 'in review: mobile#5')
    await t.pending('The Identity sheet says "identity" throughout', 'in review: mobile#2')
    await t.pending('Inbox and Agents point to "Open Identity"', 'in review: mobile#2 (on main: "Open Me")')
    await t.step('A wrong server address: the instruction in red, the text kept', async () => {
      await t.tap('trail-ask')
      await t.tap('agents-server')
      await seeText(t, 'Cancel')
      await t.type('agents-server-input', 'ftp://x')
      await t.tap('agents-server-save')
      await t.expectText('agents-server-error', 'Use an http:// or https:// server URL.')
      await t.expectText('agents-server-input', 'ftp://x')
      await t.back()
    })
    await t.step('Something that cannot be undone asks first: "Reveal the private key?"', async () => {
      await t.tap('tab-me')
      await t.tap('me-import')
      await t.type('me-import-text', TEST_WORDS)
      await t.type('me-import-name', 'alice')
      await t.tap('me-import-save')
      await t.tap('me-current')
      await t.tap('me-export')
      await seeText(t, 'Reveal the private key?')
      await t.expectText('me-export-confirm', 'Reveal')
      await answerAlert(t, 'Reveal the private key?', 'Cancel')
      await t.gone('me-export-text')
    })
    await t.step('"Remove from this device" asks "Remove this identity?"', async () => {
      await t.tap('me-identity-remove')
      await seeText(t, 'Remove this identity?')
      await answerAlert(t, 'Remove this identity?', 'Cancel')
      await t.expectText('me-identity-name', 'alice')
    })
  },
}
