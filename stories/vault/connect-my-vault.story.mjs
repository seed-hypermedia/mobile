// US-VAULT-01 Connect my vault.
// https://hyper.media/hm/z6MkpVa5nMUR5ZaUEyV1SE48KTNbwTuHRd83RwLgMKc4nGU3/mobile/user-workflows/vault/connect-my-vault
// The remote vault is the fixture server's mock (tools/mock-vault) with throwaway identities; the browser approval is
// the mock's own test control, never a real vault.
import {MOCK_VAULT, approveInBrowser, passTime, vaultControl, waitInApp, see, tapNamed} from '../identity/steps.mjs'

export default {
  id: 'US-VAULT-01',
  title: 'Connect my vault',
  story: 'mobile/user-workflows/vault/connect-my-vault',
  async run(t) {
    await vaultControl('reset')
    await t.step('Tap the identity button (on main it opens the Me tab)', async () => {
      await t.tap('trail-identity')
      await see(t, 'me-vault')
    })
    await t.step('Tap "Vault": "Local", "Vault stored on this device"', async () => {
      await t.tap('me-vault')
      await see(t, 'Storage')
      await t.expectText('vault-mode', 'Local')
      await see(t, 'Vault stored on this device')
    })
    await t.step('Check the address under "Remote vault"', async () => {
      await see(t, 'Remote vault')
      await t.expectText('vault-url', 'https://hyper.media/vault')
      await see(t, 'Keep your identities in sync across devices. Approve this device in your vault’s browser page.')
      await t.type('vault-url', MOCK_VAULT)
    })
    await t.step('Tap "Connect"', async () => {
      await t.tap('vault-connect')
      await see(t, 'vault-connect-screen')
    })
    await t.step('"Connect vault": approve this device, link expires in 15:00', async () => {
      await see(t, 'Connect vault')
      await t.expectText('vault-connect-status', 'Approve this device')
      await see(t, 'Open your vault in the browser and approve the connection, then return here.')
      await see(t, 'vault-open-browser')
      await t.expectText('vault-expiry', 'Link expires in 15:00')
      await passTime(t, 3000)
      await t.expectText('vault-expiry', 'Link expires in 14:57')
      const link = await t.text('vault-connect-link')
      t.check(link.startsWith(`${MOCK_VAULT}/connect`) && link.includes('#'), `unexpected connect link: ${link}`)
    })
    await t.step('Approve in the vault\'s browser page', async () => {
      await approveInBrowser(t)
    })
    await t.step('See "Connected"; the sheet closes by itself', async () => {
      await waitInApp(t, 'Connected')
      await see(t, 'Your identities are ready. Returning to your vault…')
      await passTime(t, 2000)
      await t.gone('vault-connect-screen')
      await t.expectText('vault-mode', 'Remote')
    })
    await t.step('Vault: "Remote", versions, last sync, the vault\'s identities', async () => {
      await see(t, MOCK_VAULT)
      await t.expectText('vault-versions', /^Local \d+ · Remote \d+ · Synced \d+$/)
      await t.expectText('vault-last-sync', /^Last sync: .+/)
      await see(t, 'Sync now')
      await see(t, 'remote-alice')
      await see(t, 'Current')
      await see(t, 'Switch to local')
      await see(t, 'Log out and clear this device')
    })
    await t.step('Go back: the vault\'s first identity is current', async () => {
      await t.back()
      await t.expectText('me-current-name', 'remote-alice')
    })
    await t.pending('Tap "Done" to return to the page', 'in review: mobile#2')
  },
}
