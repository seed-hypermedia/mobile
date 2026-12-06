// US-ID-03 Switch between my identities.
// https://hyper.media/hm/z6MkpVa5nMUR5ZaUEyV1SE48KTNbwTuHRd83RwLgMKc4nGU3/mobile/user-workflows/identity/switch-identities
// Throwaway keys only: the BIP39 test vector and a fixed test key file, never a real identity.
export default {
  id: 'US-ID-03',
  title: 'Switch between my identities',
  story: 'mobile/user-workflows/identity/switch-identities',
  async run(t) {
    await t.step('Open my identities', async () => {
      await t.tap('tab-me')
      await t.see('me-empty')
    })
    await t.step('Bring in a first identity, "alice"', async () => {
      await t.tap('me-import')
      await t.type('me-import-text', 'abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about')
      await t.expectText('me-import-status', '12 words, checksum OK.')
      await t.type('me-import-name', 'alice')
      await t.tap('me-import-save')
      await t.expectText('me-current-name', 'alice')
    })
    await t.step('Bring in a second identity, "bob"; it becomes current', async () => {
      await t.tap('me-import')
      await t.type('me-import-text', '{"keyB64":"BwcHBwcHBwcHBwcHBwcHBwcHBwcHBwcHBwcHBwcHBwc"}')
      await t.type('me-import-name', 'bob')
      await t.tap('me-import-save')
      await t.expectText('me-current-name', 'bob')
      await t.expectText('me-current-id', /· current$/)
    })
    await t.step('Tap "alice" to switch: she is current at once', async () => {
      await t.tap('me-id-alice')
      await t.expectText('me-current-name', 'alice')
      await t.see('me-id-bob')
    })
    await t.step('Switch back to "bob"', async () => {
      await t.tap('me-id-bob')
      await t.expectText('me-current-name', 'bob')
    })
  },
}
