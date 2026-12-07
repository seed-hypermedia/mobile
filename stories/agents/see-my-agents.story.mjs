// US-AGENT-01 See my agents.
// https://hyper.media/hm/z6MkpVa5nMUR5ZaUEyV1SE48KTNbwTuHRd83RwLgMKc4nGU3/mobile/user-workflows/agents/see-my-agents
// A throwaway identity restricted to the local mock agents server (the app's unlinked /agents-test route).
import {scroll, seeText, useMockAgents, waitText} from './fixture.mjs'

export default {
  id: 'US-AGENT-01',
  title: 'See my agents',
  story: 'mobile/user-workflows/agents/see-my-agents',
  url: '/agents-test',
  async run(t) {
    await t.step('Use a throwaway identity on the mock agent server', async () => {
      await useMockAgents(t)
      await t.tap('tab-read')
      await t.see('start-title')
    })
    await t.step('Tap Ask (sparkles) in the toolbar: Agents opens', async () => {
      await t.tap('trail-ask')
      await t.see('agents-placeholder')
      await t.see('agents-new')
    })
    await t.pending('Agents opens over the browser with "Done"', 'in review: mobile#2')
    await t.step('Read the server card: the address, then "Online"', async () => {
      await seeText(t, 'Agent server')
      await t.expectText('agents-server', /^http:\/\/127\.0\.0\.1:3068Online$/)
      await t.see('agents-providers')
    })
    await t.step('Under "Your agents": initial, name, "model · provider", last active', async () => {
      await seeText(t, 'Your agents')
      await t.expectText('agent-mock-agent-1', /^MMockmock-1 · Mock provider.+/)
    })
    await t.step('Pull the list down to check again', async () => {
      await scroll(t, 'agents-placeholder', -600)
      await waitText(t, 'agents-server', /Online$/)
      await t.see('agent-mock-agent-1')
    })
    await t.step('Tap the agent: its detail slides in, titled with its name', async () => {
      await t.tap('agent-mock-agent-1')
      await t.expectText('agent-title', 'Mock')
    })
    await t.step('Tap back: Agents again', async () => {
      await t.back()
      await t.see('agent-mock-agent-1')
      await t.gone('agent-title')
    })
    await t.pending('Tap "Done": the browser returns on the same page', 'in review: mobile#2')
  },
}
