// US-ID-05 Back up my key.
// https://hyper.media/hm/z6MkpVa5nMUR5ZaUEyV1SE48KTNbwTuHRd83RwLgMKc4nGU3/mobile/user-workflows/identity/back-up-my-key
// Throwaway keys only: a fixed test key file (every key byte 0x07).
import {KEY_FILE, importIdentity, see, tapNamed} from './steps.mjs'

export default {
  id: 'US-ID-05',
  title: 'Back up my key',
  story: 'mobile/user-workflows/identity/back-up-my-key',
  async run(t) {
    await t.step('Start with one identity, "bob"', async () => {
      await t.tap('tab-me')
      await importIdentity(t, KEY_FILE, 'bob')
      await t.tap('tab-read')
    })
    await t.step('Tap the identity button (on main it opens the Me tab)', async () => {
      await t.tap('trail-identity')
      await see(t, 'me-current')
    })
    await t.step('Tap the current identity: "Identity" opens', async () => {
      await t.tap('me-current')
      await see(t, 'Identity')
      await t.expectText('me-identity-name', 'bob')
    })
    await t.step('Under "Backup", tap "Export key file": it asks first', async () => {
      await see(t, 'Backup')
      await t.tap('me-export')
      await see(t, 'Reveal the private key?')
      await see(t, 'The export is your unencrypted private key. Keep it somewhere safe and never share it with anyone you don’t trust.')
    })
    await t.step('Tap "Reveal": the key file is shown', async () => {
      await t.tap('me-export-confirm')
      const text = await t.text('me-export-text')
      for (const key of ['createTime', 'publicKey', 'keyB64']) t.check(text.includes(`"${key}"`), `the key file has no "${key}": ${text}`)
      await see(t, 'me-export-copy')
      await see(t, 'me-export-share')
      await see(t, 'me-export-hide')
    })
    await t.step('Tap "Copy" (or "Share…") to keep it safe', async () => {
      await t.tap('me-export-copy')
    })
    await t.step('Tap "Hide": "Export key file" returns', async () => {
      await t.tap('me-export-hide')
      await t.gone('me-export-text')
      await see(t, 'me-export')
    })
  },
}
