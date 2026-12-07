// US-VAULT-04 My keys stay safe.
// https://hyper.media/hm/z6MkpVa5nMUR5ZaUEyV1SE48KTNbwTuHRd83RwLgMKc4nGU3/mobile/user-workflows/vault/keys-stay-safe
// Throwaway keys only: the BIP39 test vector "abandon … about". The unreachable vault is a closed local port.
import {ABANDON, backToSeed, importIdentity, waitInApp, see, tapNamed} from '../identity/steps.mjs'

export default {
  id: 'US-VAULT-04',
  title: 'My keys stay safe',
  story: 'mobile/user-workflows/vault/keys-stay-safe',
  async run(t) {
    await t.step('Tap the identity button: "Keys stay on this device, in the Keychain."', async () => {
      await t.tap('trail-identity')
      await see(t, 'Keys stay on this device, in the Keychain.')
      await importIdentity(t, ABANDON, 'alice')
    })
    await t.step('A key is revealed only on purpose, and hidden again', async () => {
      await t.tap('me-current')
      await t.tap('me-export')
      await see(t, 'Reveal the private key?')
      await t.tap('me-export-confirm')
      await see(t, 'me-export-text')
      await t.tap('me-export-hide')
      await t.gone('me-export-text')
    })
    await t.step('Removal always asks "Remove this identity?" (Cancel)', async () => {
      await t.tap('me-identity-remove')
      await see(t, 'Remove this identity?')
      await tapNamed(t, 'Cancel', {last: true})
      await t.expectText('me-identity-name', 'alice')
      await t.back()
    })
    await t.step('A vault that cannot be reached shows a red reason', async () => {
      await t.tap('me-vault')
      await t.type('vault-url', 'http://127.0.0.1:9/vault')
      await t.tap('vault-connect')
      backToSeed()
      await waitInApp(t, 'vault-poll-warning')
      await t.expectText('vault-poll-warning', /^Cannot reach the vault server/)
      await t.tap('vault-connect-cancel')
      await t.expectText('vault-mode', 'Local')
      await see(t, 'vault-current-z6Mk…YJ2f')
    })
    await t.step('"Lock vault" clears the signing keys until "Unlock vault"', async () => {
      await t.tap('vault-lock')
      await see(t, 'vault-locked')
      await t.tap('vault-unlock')
      await see(t, 'vault-current-z6Mk…YJ2f')
    })
    await t.pending('A web page says "Web page · not signed"', 'in review: mobile#1')
    await t.step('Only the app\'s own screens sign: "Commenting as alice"', async () => {
      await t.tap('tab-read')
      await t.tap('bookmark-tile-0')
      await t.tap('discussion-add')
      await t.expectText('compose-as', 'Commenting as alice')
      await t.tap('compose-cancel')
    })
  },
}
