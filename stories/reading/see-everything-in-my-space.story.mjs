// US-READ-12 See everything in my space.
// https://hyper.media/hm/z6MkpVa5nMUR5ZaUEyV1SE48KTNbwTuHRd83RwLgMKc4nGU3/mobile/user-workflows/reading/see-everything-in-my-space
import {TEAM, openSite, seeNamed} from './helpers.mjs'

async function find(t, words, kind) {
  await t.tap('open-directory')
  await t.see('dir-row-0')
  await t.type('directory-search', words)
  await t.expectText('dir-title-0', words)
  await t.expectText('dir-kind-0', kind)
  await seeNamed(t, `Open ${words}, ${kind}`)
}

export default {
  id: 'US-READ-12',
  title: 'See everything in my space',
  story: 'mobile/user-workflows/reading/see-everything-in-my-space',
  async run(t) {
    await t.step('Open the space (Seed team talks, Projects)', async () => {
      await openSite(t, `https://hyper.media/hm/${TEAM}/projects`, 'Projects')
    })
    await t.step('Open the Directory', async () => {
      await t.tap('open-directory')
      await t.see('directory-title')
      await t.see('dir-row-0')
    })
    await t.step('Every row shows its title and its kind', async () => {
      await t.see('dir-kind-0')
      await t.see('dir-kind-1')
    })
    await t.step('Type "Clerk": it reads "Open Clerk, Agent"', async () => {
      await t.type('directory-search', 'Clerk')
      await t.expectText('dir-title-0', 'Clerk')
      await t.expectText('dir-kind-0', 'Agent')
      await seeNamed(t, 'Open Clerk, Agent')
    })
    await t.step('Tap it: the agent opens as a page, read, never run', async () => {
      await t.tap('dir-row-0')
      await t.expectText('doc-title', 'Clerk')
    })
    await t.step('Back, then the app and the collection the same way', async () => {
      await t.tap('trail-back')
      await t.expectText('doc-title', 'Projects')
      await find(t, 'CRM', 'App')
      await t.tap('dir-row-0')
      await t.expectText('doc-title', 'CRM')
      await t.tap('trail-back')
      await find(t, 'Issue Tracker', 'Collection')
      await t.tap('dir-row-0')
      await t.expectText('doc-title', 'Issue Tracker')
    })
  },
}
