// US-ID-01 Create an identity.
// https://hyper.media/hm/z6MkpVa5nMUR5ZaUEyV1SE48KTNbwTuHRd83RwLgMKc4nGU3/mobile/user-workflows/identity/create-an-identity
// Makes a fresh key on the simulator's throwaway install; it is never published.
import {see, tapNamed} from './steps.mjs'

export default {
  id: 'US-ID-01',
  title: 'Create an identity',
  story: 'mobile/user-workflows/identity/create-an-identity',
  async run(t) {
    await t.step('Tap the identity button (on main it opens the Me tab)', async () => {
      await see(t, 'Identity: none, read only')
      await t.tap('trail-identity')
      await see(t, 'me-list')
    })
    await t.step('"Identities" says "No identity yet"', async () => {
      await see(t, 'me-empty')
      await see(t, 'No identity yet')
      await see(t, 'Create one to comment and talk to agents, or import one you already have.')
    })
    await t.pending('The "No identity" row has the checkmark', 'in review: mobile#2')
    await t.step('Tap "Create identity": the "New identity" sheet rises', async () => {
      await see(t, 'Keys stay on this device, in the Keychain.')
      await t.tap('me-create')
      await see(t, 'New identity')
      await see(t, 'me-create-cancel')
      await see(t, 'me-create-save')
    })
    await t.step('Wait for the 12 numbered words', async () => {
      await see(t, 'me-word-1')
      await see(t, 'me-word-12')
      await see(t, 'me-words-copy')
    })
    await t.step('Type the name "phone"', async () => {
      await t.type('me-create-name', 'phone')
    })
    await t.step('Write the 12 words down (or tap "Copy")', async () => {
      await see(t, 'Write these 12 words down and keep them private. They are the only way to restore this identity on another device.')
      await t.tap('me-words-copy')
    })
    await t.step('Turn on "I wrote down my recovery phrase"', async () => {
      await t.tap('me-create-confirm')
    })
    await t.step('Tap "Create": the sheet closes by itself', async () => {
      await t.tap('me-create-save')
      await t.expectText('me-current-name', 'phone')
      await t.gone('me-create-save')
    })
    await t.step('The new identity is first and current', async () => {
      await t.expectText('me-current-id', /^z6Mk…\w{4} · current$/)
      await t.gone('me-empty')
    })
    await t.pending('"Signs your comments, edits and bookmarks"; "No identity" loses its checkmark', 'in review: mobile#2')
    await t.pending('Tap "Done" to close the Identity sheet', 'in review: mobile#2')
    await t.step('Back in the browser, the identity button shows "phone"', async () => {
      await t.tap('tab-read')
      await see(t, 'Identity: phone')
    })
  },
}
