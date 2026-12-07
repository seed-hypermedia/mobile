// US-ID-06 Remove an identity from this device.
// https://hyper.media/hm/z6MkpVa5nMUR5ZaUEyV1SE48KTNbwTuHRd83RwLgMKc4nGU3/mobile/user-workflows/identity/remove-an-identity
// Throwaway keys only: the BIP39 test vector and a fixed test key file.
import {ABANDON, KEY_FILE, importIdentity, see, tapNamed} from './steps.mjs'

export default {
  id: 'US-ID-06',
  title: 'Remove an identity from this device',
  story: 'mobile/user-workflows/identity/remove-an-identity',
  async run(t) {
    await t.step('Start with two identities: "alice", then "bob" (current)', async () => {
      await t.tap('tab-me')
      await importIdentity(t, ABANDON, 'alice')
      await importIdentity(t, KEY_FILE, 'bob')
      await t.tap('tab-read')
    })
    await t.step('Tap the identity button (on main it opens the Me tab)', async () => {
      await t.tap('trail-identity')
      await see(t, 'me-id-alice')
    })
    await t.step('Swipe the "alice" row left and tap delete', async () => {
      await t.tap('me-id-alice-delete')
    })
    await t.step('Read the alert "Remove this identity?"', async () => {
      await see(t, 'Remove this identity?')
      await see(t, 'Its key is deleted from this device. Without its recovery phrase or a key file, it can’t be recovered.')
      await see(t, 'me-remove-confirm')
    })
    await t.step('Tap "Remove": the row goes, "bob" stays current', async () => {
      await t.tap('me-remove-confirm')
      await t.gone('me-id-alice')
      await t.expectText('me-current-name', 'bob')
    })
  },
}
