// US-ID-08 Choose my server.
// https://hyper.media/hm/z6MkpVa5nMUR5ZaUEyV1SE48KTNbwTuHRd83RwLgMKc4nGU3/mobile/user-workflows/identity/choose-my-server
// "Another server" is the local fixture server (tools/test-server), which answers /hm/api/config.
import {see, tapNamed} from './steps.mjs'

export default {
  id: 'US-ID-08',
  title: 'Choose my server',
  story: 'mobile/user-workflows/identity/choose-my-server',
  async run(t) {
    await t.step('Tap the identity button (on main it opens the Me tab)', async () => {
      await t.tap('trail-identity')
      await see(t, 'me-list')
    })
    await t.step('Tap "Server" (shows "hyper.media")', async () => {
      await t.expectText('me-server-host', 'hyper.media')
      await t.tap('me-server')
      await see(t, 'me-server-list')
      await see(t, 'The public Seed network')
      await see(t, 'For testing')
    })
    await t.step('Tap the preset "dev.hyper.media"', async () => {
      await t.tap('me-server-dev')
      await see(t, 'me-server-dev')
    })
    await t.step('Or type another server and tap "Connect"', async () => {
      await see(t, 'Another server')
      await t.type('me-server-input', 'http://127.0.0.1:4790')
      await t.tap('me-server-connect')
      await t.expectText('me-saved-0-host', '127.0.0.1:4790')
      await see(t, 'Saved servers')
      await t.expectText('me-server-input', '')
    })
    await t.step('Or pick a saved server: hyper.media, then the saved one', async () => {
      await t.tap('me-server-hyper')
      await t.tap('me-saved-0')
    })
    await t.step('Go back: "Server" shows the new host', async () => {
      await t.back()
      await t.expectText('me-server-host', '127.0.0.1:4790')
    })
    await t.pending('Tap "Done" to return to the page', 'in review: mobile#2')
  },
}
