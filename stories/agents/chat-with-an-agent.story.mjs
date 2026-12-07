// US-AGENT-05 Chat with an agent.
// https://hyper.media/hm/z6MkpVa5nMUR5ZaUEyV1SE48KTNbwTuHRd83RwLgMKc4nGU3/mobile/user-workflows/agents/chat-with-an-agent
// The mock agents server scripts each reply; the identity is a throwaway one restricted to it.
import {expectDisabled, seeIdLike, seeText, useMockAgents, waitText} from './fixture.mjs'

export default {
  id: 'US-AGENT-05',
  title: 'Chat with an agent',
  story: 'mobile/user-workflows/agents/chat-with-an-agent',
  url: '/agents-test',
  async run(t) {
    await t.step('Use a throwaway identity on the mock agent server', async () => {
      await useMockAgents(t)
      await t.tap('tab-read')
    })
    await t.step('Open Agents with Ask in the toolbar', async () => {
      await t.tap('trail-ask')
      await t.see('agent-mock-agent-1')
    })
    await t.pending('Agents opens over the browser with "Done"', 'in review: mobile#2')
    await t.step('Tap your agent: its detail slides in', async () => {
      await t.tap('agent-mock-agent-1')
      await t.expectText('agent-title', 'Mock')
    })
    await t.step('Tap "New conversation": an empty chat', async () => {
      await t.tap('agent-new-session')
      await t.see('agents-composer')
      await seeText(t, 'New chat')
      await seeText(t, 'Say something to start this conversation.')
    })
    await t.step('Type a message: Send turns on only with text', async () => {
      await expectDisabled(t, 'agents-send', true)
      await t.type('agents-composer', '   ')
      await expectDisabled(t, 'agents-send', true)
      await t.type('agents-composer', 'What is the Harness?')
      await expectDisabled(t, 'agents-send', false)
    })
    await t.step('Tap send: my bubble at once, the field empties', async () => {
      await t.tap('agents-send')
      await seeText(t, 'What is the Harness?')
      await waitText(t, 'agents-composer', '')
    })
    await t.step('Watch the reply grow, with a status row and "Stop"', async () => {
      await t.see('agents-stop')
      await seeText(t, /^(Thinking…|Replying…|Running a tool…)$/)
      await seeText(t, /^The Harness is built on three nouns/, 15000)
      await t.see(await seeIdLike(t, /^run-run-/))
      await seeText(t, 'Done', 15000)
      await t.gone('agents-stop')
    })
    await t.step('Write the next message; the title names the conversation', async () => {
      await t.expectText('agents-chat-title', 'What is the Harness?')
      await t.type('agents-composer', 'Read the protocol document')
      await t.tap('agents-send')
      await seeText(t, 'Let me look that up.', 15000)
      await seeIdLike(t, /^tool-status-/)
      await seeText(t, /^That resolves to/, 15000)
    })
    await t.step('Leave: back to the agent, back to Agents', async () => {
      await t.back()
      await t.expectText('agent-title', 'Mock')
      await seeText(t, 'What is the Harness?')
      await t.back()
      await t.see('agent-mock-agent-1')
    })
    await t.pending('Tap "Done" to return to the browser', 'in review: mobile#2')
  },
}
