// US-AGENT-04 Create an agent.
// https://hyper.media/hm/z6MkpVa5nMUR5ZaUEyV1SE48KTNbwTuHRd83RwLgMKc4nGU3/mobile/user-workflows/agents/create-an-agent
// The agent is created on the local mock agents server by a throwaway identity.
import {expectDisabled, seeIdLike, seeText, useMockAgents, waitText} from './fixture.mjs'

export default {
  id: 'US-AGENT-04',
  title: 'Create an agent',
  story: 'mobile/user-workflows/agents/create-an-agent',
  url: '/agents-test',
  async run(t) {
    await t.step('Use a throwaway identity on the mock agent server', async () => {
      await useMockAgents(t)
      await t.tap('tab-read')
    })
    await t.step('Open Agents with Ask in the toolbar', async () => {
      await t.tap('trail-ask')
      await t.see('agents-new')
    })
    await t.pending('Agents opens over the browser with "Done"', 'in review: mobile#2')
    await t.step('Tap the add button: "New agent" rises, "Create" dimmed', async () => {
      await t.tap('agents-new')
      await seeText(t, 'New agent')
      await expectDisabled(t, 'agents-create-save', true)
    })
    await t.step('Type a name', async () => {
      await t.type('agents-create-name', 'Research assistant')
    })
    await t.step('The first provider is ticked', async () => {
      const row = await t.session.find('agents-provider-mock-provider', true, false)
      t.check(/check/i.test(JSON.stringify(row.props)) && !/"(aria-)?checked":false/.test(JSON.stringify(row.props)), `the first provider is not ticked: ${JSON.stringify(row.props).slice(0, 300)}`)
    })
    await t.step("The provider's default model is ticked once listed", async () => {
      await t.see('agents-model-mock-1')
      await seeText(t, 'Mock 1 (mock-1)')
    })
    await t.step('Read the system prompt', async () => {
      await waitText(t, 'agents-create-prompt', 'You are a helpful assistant working inside Seed Hypermedia.')
      await seeText(t, 'The standing instruction for every conversation.')
    })
    await t.step('Tap "Create": the new agent opens, with no conversations yet', async () => {
      await expectDisabled(t, 'agents-create-save', false)
      await t.tap('agents-create-save')
      await t.expectText('agent-title', 'Research assistant')
      await t.see('agent-new-session')
      await seeText(t, 'No conversations yet. Start one to talk to this agent.')
    })
    await t.step('Go back: it is listed under "Your agents"', async () => {
      await t.back()
      await seeIdLike(t, /^agent-(?!mock-agent-1$)/)
      await seeText(t, 'Research assistant')
    })
    await t.step('Variation: Cancel creates nothing', async () => {
      await t.tap('agents-new')
      await t.type('agents-create-name', 'Never saved')
      await t.tap('agents-create-close')
      await t.see('agents-placeholder')
      const {nodes} = await t.session.tree()
      t.check(!nodes.some((n) => !n.inactive && n.props.text === 'Never saved'), '"Never saved" was created')
    })
  },
}
