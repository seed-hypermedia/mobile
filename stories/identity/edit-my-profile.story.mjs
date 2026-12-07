// US-ID-07 Edit my profile.
// https://hyper.media/hm/z6MkpVa5nMUR5ZaUEyV1SE48KTNbwTuHRd83RwLgMKc4nGU3/mobile/user-workflows/identity/edit-my-profile
// Publishes on dev.hyper.media, never hyper.media, with the throwaway BIP39 test vector "letter advice cage …".
import {LETTER_ADVICE, importIdentity, useDevServer, see, tapNamed} from './steps.mjs'

export default {
  id: 'US-ID-07',
  title: 'Edit my profile',
  story: 'mobile/user-workflows/identity/edit-my-profile',
  async run(t) {
    const name = `Story tester ${new Date().toISOString().slice(0, 16).replace('T', ' ')}`
    await t.step('Start on dev.hyper.media with a throwaway identity', async () => {
      await useDevServer(t)
      await importIdentity(t, LETTER_ADVICE, 'tester', null)
      await see(t, 'me-current')
      await t.tap('tab-read')
    })
    await t.step('Tap the identity button (on main it opens the Me tab)', async () => {
      await t.tap('trail-identity')
      await see(t, 'me-current')
    })
    await t.step('Tap the current identity: "Identity" opens', async () => {
      await t.tap('me-current')
      await see(t, 'me-identity-name')
    })
    await t.step('Tap "Edit profile": it loads the published profile', async () => {
      await t.tap('me-identity-edit-profile')
      await see(t, 'Edit profile')
      await see(t, 'profile-form', 15000)
    })
    await t.step('Fill in "Display name" and "Summary"', async () => {
      await see(t, 'Public profile')
      await see(t, 'Published on dev.hyper.media. Visible to everyone.')
      await t.type('profile-name', name)
      await t.type('profile-summary', 'A throwaway profile from the story runs.')
    })
    await t.step('Tap "Save": it is signed and published', async () => {
      await t.tap('profile-save')
    })
    await t.step('"Profile updated", and "Cancel" becomes "Done"', async () => {
      await see(t, 'profile-success', 20000)
      await t.expectText('profile-success', 'Profile updated')
      await t.expectText('profile-cancel', 'Done')
    })
    await t.step('Tap "Done": the new display name is shown', async () => {
      await t.tap('profile-cancel')
      await t.expectText('me-current-name', name)
    })
  },
}
