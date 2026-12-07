// US-AGENT-09 Stay connected to a conversation.
// https://hyper.media/hm/z6MkpVa5nMUR5ZaUEyV1SE48KTNbwTuHRd83RwLgMKc4nGU3/mobile/user-workflows/agents/stay-connected
// The mock agents server drops the live stream on request and adds a message while the app is cut off.
import {fixture, letTimePass, seeText, useMockAgents, waitText} from './fixture.mjs'

export default {
  id: 'US-AGENT-09',
  title: 'Stay connected to a conversation',
  story: 'mobile/user-workflows/agents/stay-connected',
  url: '/agents-test',
  async run(t) {
    await t.step('Open a conversation on the mock agent server', async () => {
      await useMockAgents(t)
      await t.tap('agent-mock-agent-1')
      await t.tap('session-mock-session')
      await t.see('message-mock-session-17', 15000)
    })
    await t.step('Keep it open: replies and run cards arrive by themselves', async () => {
      await t.type('agents-composer', 'Plan the summary')
      await t.tap('agents-send')
      await seeText(t, "I'll work through this in three steps.", 15000)
      await waitText(t, 'run-run-mock-session-18', /Done/)
      await seeText(t, /^Done — all three steps are settled\.$/, 15000)
    })
    await t.step('The connection drops: a line says so, with "Retry"', async () => {
      await fixture('/dev/disconnect')
      await seeText(t, 'Live connection lost. Reconnect to see the latest messages.', 4000)
      await t.see('agents-retry')
    })
    await t.step('Wait: it reconnects and the missed message appears once', async () => {
      await letTimePass(t, 3000)
      await seeText(t, 'Recovered the message sent while disconnected.', 15000)
      await t.gone('agents-error')
      const {nodes} = await t.session.tree()
      const seen = nodes.filter((n) => !n.inactive && n.props.text === 'Recovered the message sent while disconnected.')
      t.check(seen.length === 1, `the recovered message shows ${seen.length} times`)
    })
    await t.step('Or reconnect now with the refresh symbol', async () => {
      await t.tap('agents-reconnect')
      await seeText(t, 'Recovered the message sent while disconnected.', 15000)
      await t.see('agents-composer')
      await t.gone('agents-error')
    })
    await t.pending('Close Agents with "Done" and reopen it where it was', 'in review: mobile#2')
  },
}
