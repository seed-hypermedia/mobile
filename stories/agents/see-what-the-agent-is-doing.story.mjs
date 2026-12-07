// US-AGENT-06 See what the agent is doing.
// https://hyper.media/hm/z6MkpVa5nMUR5ZaUEyV1SE48KTNbwTuHRd83RwLgMKc4nGU3/mobile/user-workflows/agents/see-what-the-agent-is-doing
// The mock agents server's scripted runs: a tool call, a plan with sub-tasks, a timer wait and a triggered conversation.
import {scroll, seeText, useMockAgents, waitText} from './fixture.mjs'

export default {
  id: 'US-AGENT-06',
  title: 'See what the agent is doing',
  story: 'mobile/user-workflows/agents/see-what-the-agent-is-doing',
  url: '/agents-test',
  async run(t) {
    await t.step('Open a conversation and ask the agent to read something', async () => {
      await useMockAgents(t, '/dev/reset', ['/dev/parity'])
      await t.tap('agent-mock-agent-1')
      await t.tap('session-mock-session')
      await t.type('agents-composer', 'Read that document')
      await t.tap('agents-send')
    })
    await t.step('Find the tool card: gear, verb, status', async () => {
      await t.see('tool-mock-session-20', 15000)
      await waitText(t, 'tool-status-mock-session-20', 'Done')
    })
    await t.step('Tap the card: "Input", then "Output"; tap again to close', async () => {
      await t.tap('tool-mock-session-20')
      await t.expectText('tool-input-label-mock-session-20', 'Input')
      await t.expectText('tool-output-label-mock-session-20', 'Output')
      await t.expectText('tool-input-mock-session-20', '{\n  "address": "hm://hyper.media"\n}')
      await t.tap('tool-mock-session-20')
      await t.gone('tool-detail-mock-session-20')
    })
    await t.step('Read the run card: title, badge "Done", time and tokens', async () => {
      await t.expectText('run-run-mock-session-18', /^Read that documentDone\d+s · .*tokens$/)
    })
    await t.step('A waiting run says why, with a countdown', async () => {
      await t.back()
      await t.tap('session-parity-timer')
      await t.expectText('run-run-timer', /Waiting.*Waking in \d+m \d+s/)
    })
    await t.step('Tap a sub-task: its conversation opens, with no message field', async () => {
      await t.back()
      await t.tap('session-parity-parent')
      await t.see('step-parity-root-read')
      await t.tap('child-parity-child-run')
      await t.expectText('agents-chat-title', 'Read the sources')
      await t.gone('agents-composer')
      await t.expectText('agents-parent', 'Driven by a parent conversation. Open it to intervene.')
    })
    await t.step('Tap "Driven by a parent conversation": the parent opens', async () => {
      await t.tap('agents-parent')
      await t.expectText('agents-chat-title', 'Research plan')
      await t.see('agents-composer')
    })
    await t.step('A triggered conversation: the first row names the trigger', async () => {
      for (let i = 0; i < 4 && !(await t.session.tree()).nodes.some((n) => !n.inactive && n.props.testId === 'agent-title'); i++) await t.back()
      await t.tap('session-parity-trigger')
      await scroll(t, 'agents-transcript', -10000)
      await seeText(t, 'Document watcher')
      await t.tap('context-toggle-trigger-fixture-firing')
      await t.see('context-detail-trigger-fixture-firing')
    })
  },
}
