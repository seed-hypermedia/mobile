// US-ID-04 See and share my account.
// https://hyper.media/hm/z6MkpVa5nMUR5ZaUEyV1SE48KTNbwTuHRd83RwLgMKc4nGU3/mobile/user-workflows/identity/see-and-share-my-account
// Throwaway keys only: the BIP39 test vector "abandon … about".
import {ABANDON, importIdentity, see, tapNamed} from './steps.mjs'

export default {
  id: 'US-ID-04',
  title: 'See and share my account',
  story: 'mobile/user-workflows/identity/see-and-share-my-account',
  async run(t) {
    await t.step('Start with one identity, "alice"', async () => {
      await t.tap('tab-me')
      await importIdentity(t, ABANDON, 'alice')
      await t.tap('tab-read')
    })
    await t.step('Tap the identity button (on main it opens the Me tab)', async () => {
      await t.tap('trail-identity')
      await see(t, 'me-current')
    })
    await t.step('Tap the current identity: "Identity" opens', async () => {
      await t.tap('me-current')
      await see(t, 'Identity')
      await t.expectText('me-identity-name', 'alice')
      await see(t, 'Current identity')
    })
    await t.step('Read the full account ID under "Account ID"', async () => {
      await see(t, 'Account ID')
      await t.expectText('me-identity-id', /^z6Mk[1-9A-HJ-NP-Za-km-z]{40,}YJ2f$/)
    })
    await t.step('Tap "Copy account ID"', async () => {
      await t.tap('me-identity-copy-id')
    })
    await t.step('Or "Share account ID…" opens the share sheet', async () => {
      await see(t, 'Share account ID…')
    })
    await t.step('Tap "Key name": "Rename key" asks for a name', async () => {
      await t.expectText('me-identity-keyname', 'alice')
      await t.tap('me-identity-rename')
      await see(t, 'Rename key')
      await see(t, 'Letters, numbers, dashes and underscores.')
      await t.expectText('me-rename-input', 'alice')
    })
    await t.step('Type "carol" and tap "Save": the name follows everywhere', async () => {
      await t.type('me-rename-input', 'carol')
      await t.tap('me-rename-confirm')
      await t.expectText('me-identity-keyname', 'carol')
      await t.expectText('me-identity-name', 'carol')
      await t.back()
      await t.expectText('me-current-name', 'carol')
      await t.tap('tab-read')
      await see(t, 'Identity: carol')
    })
  },
}
