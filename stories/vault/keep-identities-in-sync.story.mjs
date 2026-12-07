// US-VAULT-02 Keep my identities in sync across devices.
// https://hyper.media/hm/z6MkpVa5nMUR5ZaUEyV1SE48KTNbwTuHRd83RwLgMKc4nGU3/mobile/user-workflows/vault/keep-identities-in-sync
// The remote vault is the fixture server's mock (tools/mock-vault) with throwaway identities.
import {KEY_FILE, connectVault, importIdentity, passTime, vaultControl, see, tapNamed} from '../identity/steps.mjs'

export default {
  id: 'US-VAULT-02',
  title: 'Keep my identities in sync across devices',
  story: 'mobile/user-workflows/vault/keep-identities-in-sync',
  async run(t) {
    await vaultControl('reset')
    await t.step('Start connected to a remote vault', async () => {
      await t.tap('tab-me')
      await t.tap('me-vault')
      await connectVault(t)
      await t.back()
    })
    await t.step('Change an identity: import "phone" on this phone', async () => {
      await importIdentity(t, KEY_FILE, 'phone')
    })
    await t.step('Leave the app open: the change reaches the vault', async () => {
      const deadline = Date.now() + 20000
      let names = []
      while (Date.now() < deadline) {
        names = (await fetch('http://127.0.0.1:4790/vault/__test/state').then((r) => r.json())).names
        if (names.includes('phone')) break
        await passTime(t, 2000)
      }
      t.check(names.includes('phone'), `the vault never got "phone": ${names.join(', ')}`)
      // Meanwhile another device adds an identity to the vault.
      await vaultControl('remote-add')
    })
    await t.step('Open Vault to check', async () => {
      await t.tap('tab-read')
      await t.tap('trail-identity')
      await t.tap('me-vault')
      await t.expectText('vault-mode', 'Remote')
    })
    await t.step('Read "Storage": versions and the last sync', async () => {
      await t.expectText('vault-versions', /^Local (\d+) · Remote \d+ · Synced \1$/)
      await t.expectText('vault-last-sync', /^Last sync: .+/)
    })
    await t.step('Tap "Sync now" to hurry it', async () => {
      await t.tap('vault-sync')
      await t.expectText('vault-sync', 'Sync now')
    })
    await t.step('"Identities": the other device\'s one is here, ready to use', async () => {
      await see(t, 'remote-bob')
      await see(t, 'phone')
      await see(t, 'Use remote-bob')
    })
  },
}
