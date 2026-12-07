// US-VAULT-03 Lock my vault, switch to local, or log out.
// https://hyper.media/hm/z6MkpVa5nMUR5ZaUEyV1SE48KTNbwTuHRd83RwLgMKc4nGU3/mobile/user-workflows/vault/lock-and-leave-my-vault
// Throwaway keys only: the BIP39 test vector "abandon … about", in the local vault.
import {ABANDON, importIdentity, see, tapNamed} from '../identity/steps.mjs'

export default {
  id: 'US-VAULT-03',
  title: 'Lock my vault',
  story: 'mobile/user-workflows/vault/lock-and-leave-my-vault',
  async run(t) {
    await t.step('Start on Vault with one identity, "alice"', async () => {
      await t.tap('tab-me')
      await importIdentity(t, ABANDON, 'alice')
      await t.tap('me-vault')
      await t.expectText('vault-mode', 'Local')
      await see(t, 'vault-current-z6Mk…YJ2f')
    })
    await t.step('Tap "Lock vault": "Locked", "Unlock vault"', async () => {
      await t.tap('vault-lock')
      await t.expectText('vault-locked', 'Locked')
      await see(t, 'Unlock vault')
      await see(t, 'Reopen using the key kept in this device’s Keychain.')
      await t.gone('vault-url')
      await t.gone('vault-current-z6Mk…YJ2f')
    })
    await t.step('Elsewhere: no identity, the button is dashed', async () => {
      await t.back()
      await see(t, 'me-empty')
      await t.tap('tab-read')
      await see(t, 'Identity: none, read only')
    })
    await t.step('Tap "Unlock vault": every identity returns', async () => {
      await t.tap('tab-me')
      await t.tap('me-vault')
      await t.tap('vault-unlock')
      await t.expectText('vault-mode', 'Local')
      await see(t, 'vault-current-z6Mk…YJ2f')
      await t.back()
      await t.expectText('me-current-name', 'alice')
    })
  },
}
