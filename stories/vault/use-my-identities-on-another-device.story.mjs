// US-VAULT-05 Use my identities on another device.
// https://hyper.media/hm/z6MkpVa5nMUR5ZaUEyV1SE48KTNbwTuHRd83RwLgMKc4nGU3/mobile/user-workflows/vault/use-my-identities-on-another-device
// One simulator plays both devices: the first phone connects and syncs, then "Log out and clear this device" leaves
// it with no identity, like a new install. The vault is the fixture server's mock with throwaway identities.
import {KEY_FILE, MOCK_VAULT, approveInBrowser, connectVault, passTime, waitInApp, importIdentity, vaultControl, see, tapNamed} from '../identity/steps.mjs'

export default {
  id: 'US-VAULT-05',
  title: 'Use my identities on another device',
  story: 'mobile/user-workflows/vault/use-my-identities-on-another-device',
  async run(t) {
    await vaultControl('reset')
    await t.step('First phone: "phone" is in the remote vault, synced', async () => {
      await t.tap('tab-me')
      await importIdentity(t, KEY_FILE, 'phone')
      await t.tap('me-vault')
      await connectVault(t)
      await t.tap('vault-sync')
      await t.expectText('vault-versions', /^Local (\d+) · Remote \d+ · Synced \1$/)
      const {names} = await fetch(`${MOCK_VAULT}/__test/state`).then((r) => r.json())
      t.check(names.includes('phone'), `the vault has no "phone": ${names.join(', ')}`)
    })
    await t.step('Now a new device: log out and clear this one', async () => {
      await t.tap('vault-logout')
      await t.tap('vault-logout-confirm')
      await t.expectText('vault-mode', 'Local')
      await t.back()
      await see(t, 'me-empty')
      await t.tap('tab-read')
    })
    await t.step('On the new device, tap the identity button (dashed)', async () => {
      await see(t, 'Identity: none, read only')
      await t.tap('trail-identity')
      await see(t, 'No identity yet')
    })
    await t.step('Tap "Vault": "Local", "No identities yet"', async () => {
      await t.tap('me-vault')
      await t.expectText('vault-mode', 'Local')
      await see(t, 'Vault stored on this device')
      await see(t, 'vault-empty')
      // A real new install holds "https://hyper.media/vault" here; this simulator logged out, so it keeps the address.
      await t.see('vault-url')
    })
    await t.step('Use the same vault address and tap "Connect"', async () => {
      await t.type('vault-url', MOCK_VAULT)
      await t.tap('vault-connect')
      await t.expectText('vault-connect-status', 'Approve this device')
      await t.expectText('vault-expiry', /^Link expires in 1[45]:\d\d$/)
    })
    await t.step('Approve in the browser: "Connected"', async () => {
      await approveInBrowser(t)
      await waitInApp(t, 'Connected')
      await passTime(t, 2000)
      await t.expectText('vault-mode', 'Remote')
    })
    await t.step('Every identity from the vault, the first one current', async () => {
      // A real new install makes the vault's first identity current; this simulator logged out and kept its choice.
      await see(t, 'remote-alice')
      await see(t, 'phone')
      await see(t, 'Current')
      await see(t, 'Use remote-alice')
    })
    await t.step('Tap "Use" beside "remote-alice"', async () => {
      await tapNamed(t, 'Use remote-alice')
      await t.back()
      await t.expectText('me-current-name', 'remote-alice')
    })
    await t.pending('Tap "Done" to return to Start', 'in review: mobile#2')
    await t.step('Back on Start, the identity button shows "remote-alice"', async () => {
      await t.tap('tab-read')
      await see(t, 'Identity: remote-alice')
    })
  },
}
