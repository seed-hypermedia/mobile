// US-ID-02 Import an identity.
// https://hyper.media/hm/z6MkpVa5nMUR5ZaUEyV1SE48KTNbwTuHRd83RwLgMKc4nGU3/mobile/user-workflows/identity/import-an-identity
// Throwaway keys only: the BIP39 test vector "abandon … about".
import {ABANDON, KEY_FILE, see, tapNamed} from './steps.mjs'

export default {
  id: 'US-ID-02',
  title: 'Import an identity',
  story: 'mobile/user-workflows/identity/import-an-identity',
  async run(t) {
    await t.step('Tap the identity button (on main it opens the Me tab)', async () => {
      await t.tap('trail-identity')
      await see(t, 'me-empty')
    })
    await t.step('Tap "Import identity": the "Import identity" sheet rises', async () => {
      await t.tap('me-import')
      await see(t, 'Import identity')
      await see(t, 'me-import-cancel')
      await see(t, 'me-import-save')
    })
    await t.step('Type the recovery phrase into the large field', async () => {
      await t.see('me-import-text')
      await t.type('me-import-text', 'abandon abandon abandon abandon abandon abandon abandon')
    })
    await t.step('The line under the field follows the typing', async () => {
      await t.expectText('me-import-status', '7 of 12 words.')
      await t.type('me-import-text', 'abandon abandonn')
      await t.expectText('me-import-status', 'Word 2 is not a valid recovery word.')
      await t.type('me-import-text', KEY_FILE)
      await t.expectText('me-import-status', 'Key file')
      await t.type('me-import-text', ABANDON)
      await t.expectText('me-import-status', '12 words, checksum OK.')
    })
    await t.step('Type the name "alice"', async () => {
      await t.type('me-import-name', 'alice')
    })
    await t.step('Tap "Import": the sheet closes', async () => {
      await t.tap('me-import-save')
      await t.gone('me-import-save')
    })
    await t.step('"alice" is the first identity, current', async () => {
      await t.expectText('me-current-name', 'alice')
      await t.expectText('me-current-id', 'z6Mk…YJ2f · current')
    })
    await t.pending('Tap "Done" to close the Identity sheet', 'in review: mobile#2')
    await t.step('Back in the browser, the identity button shows "alice"', async () => {
      await t.tap('tab-read')
      await see(t, 'Identity: alice')
    })
  },
}
