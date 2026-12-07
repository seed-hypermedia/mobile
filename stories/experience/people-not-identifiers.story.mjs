// US-APP-06 People, not identifiers.
// https://hyper.media/hm/z6MkpVa5nMUR5ZaUEyV1SE48KTNbwTuHRd83RwLgMKc4nGU3/mobile/user-workflows/experience/people-not-identifiers
// Two throwaway identities (the fixed test keys), notifications from the local notify fixture, and a public
// hyper.media document. Nothing is published.
import {TEST_KEY_2, middayClock, readerOnFixture, seeText, followAppClock, openAddress} from '../agents/fixture.mjs'

export default {
  id: 'US-APP-06',
  title: 'People, not identifiers',
  story: 'mobile/user-workflows/experience/people-not-identifiers',
  env: middayClock(),
  async run(t) {
    followAppClock(t)
    await t.step('Two identities on the phone; "Reader" is current', async () => {
      await readerOnFixture(t, {name: 'Second', key: TEST_KEY_2})
      await t.tap('me-import')
      await t.type('me-import-text', '{"keyB64":"BwcHBwcHBwcHBwcHBwcHBwcHBwcHBwcHBwcHBwcHBwc"}')
      await t.type('me-import-name', 'Reader')
      await t.tap('me-import-save')
      await t.expectText('me-current-name', 'Reader')
    })
    await t.step('The toolbar: the initial on a disc, read as "Identity: Reader"', async () => {
      await t.tap('tab-read')
      await seeText(t, 'Identity: Reader')
      await t.expectText('trail-identity', 'R')
    })
    await t.step('A page byline shows its authors by name, never a key', async () => {
      await openAddress(t, 'https://hyper.media/protocol/documents')
      await t.expectText('doc-title', 'Documents')
      const author = await t.text('doc-author-0')
      t.check(!/z6Mk|…/.test(author), `the byline names the author "${author}", a short key`)
    })
    await t.pending('The one-line byline and the site name in the bar', 'in review: mobile#4')
    await t.pending('Margin notes name who commented', 'in review: mobile#4')
    await t.pending('Page details names the signer of each version', 'in review: mobile#1')
    await t.step('The Inbox: each row is a sentence with a person\'s name', async () => {
      await t.tap('tab-activity')
      await t.expectText('activity-row-today', /Ana replied to you inHypermedia/)
      await t.expectText('activity-row-earlier', /Ben mentioned you inHypermedia/)
    })
    await t.step('My identities: names, then the short key in grey', async () => {
      await t.tap('tab-me')
      await t.expectText('me-current-name', 'Reader')
      await t.expectText('me-current-id', /^z6Mk.+ · current$/)
      await t.expectText('me-id-Second', /^SSecondz6Mk/)
    })
    await t.pending('"Signs your comments, edits and bookmarks" under the current identity', 'in review: mobile#2')
    await t.step('The full account ID is on the identity, with Copy and Share', async () => {
      await t.tap('me-current')
      await t.expectText('me-identity-id', /^z6Mk[1-9A-HJ-NP-Za-km-z]{40,}$/)
      await t.expectText('me-identity-copy-id', 'Copy account ID')
      await t.expectText('me-identity-share-id', 'Share account ID…')
    })
    await t.step('Comment as a name: "Commenting as" and my name', async () => {
      await t.tap('tab-read')
      await t.tap('discussion-add')
      await t.expectText('compose-as', 'Commenting as Reader')
      await t.tap('compose-cancel')
    })
  },
}
