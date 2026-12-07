// US-AGENT-08 Return to earlier conversations.
// https://hyper.media/hm/z6MkpVa5nMUR5ZaUEyV1SE48KTNbwTuHRd83RwLgMKc4nGU3/mobile/user-workflows/agents/return-to-conversations
// The mock agents server holds a long history of conversations; the identity is a throwaway one.
import {seeText, useMockAgents, waitText} from './fixture.mjs'

export default {
  id: 'US-AGENT-08',
  title: 'Return to earlier conversations',
  story: 'mobile/user-workflows/agents/return-to-conversations',
  url: '/agents-test',
  async run(t) {
    await t.step('Use a throwaway identity with many conversations', async () => {
      await useMockAgents(t, '/dev/reset', ['/dev/seed-sessions'])
      await t.tap('tab-read')
    })
    await t.step('Open Agents with Ask in the toolbar', async () => {
      await t.tap('trail-ask')
      await t.see('agent-mock-agent-1')
    })
    await t.pending('Agents opens over the browser with "Done"', 'in review: mobile#2')
    await t.step('Tap the agent: its name once loaded', async () => {
      await t.tap('agent-mock-agent-1')
      await t.expectText('agent-title', 'Mock')
    })
    await t.step('Read "Configuration": model, provider, system prompt', async () => {
      await seeText(t, 'Configuration')
      await seeText(t, 'mock-1')
      await seeText(t, 'Mock provider')
      await seeText(t, 'A scripted agent used to demo the mobile UI without spending a model call.')
    })
    await t.step('Find an older conversation: "Load more conversations"', async () => {
      await seeText(t, 'Conversations')
      await t.see('session-mock-session')
      await t.tap('agents-more-sessions')
      await t.see('session-older-54')
    })
    await t.step('Tap a conversation: the history, at its newest message', async () => {
      await t.tap('session-mock-session')
      await t.see('message-mock-session-17', 15000)
      await t.see('agents-composer')
    })
    await t.step('Continue writing', async () => {
      await t.type('agents-composer', 'Pick up where we left off')
      await t.tap('agents-send')
      await seeText(t, 'Pick up where we left off')
      await seeText(t, /^The Harness is built on three nouns/, 15000)
    })
    await t.step('Go back: the agent, then Agents', async () => {
      await t.back()
      await t.expectText('agent-title', 'Mock')
      await t.back()
      await t.see('agent-mock-agent-1')
    })
    await t.pending('Tap "Done" to return to the browser', 'in review: mobile#2')
  },
}
