// US-AGENT-07 Steer a run.
// https://hyper.media/hm/z6MkpVa5nMUR5ZaUEyV1SE48KTNbwTuHRd83RwLgMKc4nGU3/mobile/user-workflows/agents/steer-a-run
// Every control is a signed request to the local mock agents server, by a throwaway identity.
import {seeIdLike, seeText, useMockAgents, waitText} from './fixture.mjs'

export default {
  id: 'US-AGENT-07',
  title: 'Steer a run',
  story: 'mobile/user-workflows/agents/steer-a-run',
  url: '/agents-test',
  async run(t) {
    await t.step('Open a conversation on the mock agent server', async () => {
      await useMockAgents(t, '/dev/reset', ['/dev/parity'])
      await t.tap('agent-mock-agent-1')
      await t.tap('session-mock-session')
      await t.see('agents-composer')
    })
    await t.step('Stop a reply: the status row goes, the run reads "Canceled"', async () => {
      await t.type('agents-composer', 'Plan the summary')
      await t.tap('agents-send')
      await t.see('agents-stop', 15000)
      await t.tap('agents-stop')
      await t.gone('agents-stop')
      await waitText(t, 'run-run-mock-session-18', /Canceled/)
    })
    await t.step('Answer a waiting run: "Answer", then "Done"', async () => {
      await t.type('agents-composer', 'Ask me before continuing')
      await t.tap('agents-send')
      const answer = await seeIdLike(t, /^answer-run-mock-session-/)
      const run = answer.replace(/^answer-/, 'run-')
      await waitText(t, run, /^Ask me before continuingWaiting.+Answer/)
      await t.tap(answer)
      await waitText(t, run, /Done/)
      await seeText(t, 'Thanks — carrying on with that confirmed.')
    })
    await t.step('Resume a run paused on its budget', async () => {
      await t.back()
      await t.tap('session-parity-budget-pause')
      await waitText(t, 'run-run-budget-pause', /Paused on its budget\. Resume to continue\./)
      await t.expectText('answer-run-budget-pause', 'Resume')
      await t.tap('answer-run-budget-pause')
      await waitText(t, 'run-run-budget-pause', /Done/)
    })
    await t.step('Cancel a run in progress: red "Cancel", no confirmation', async () => {
      await t.back()
      await t.tap('session-parity-timer')
      await t.expectText('cancel-run-timer', 'Cancel')
      await t.tap('cancel-run-timer')
      await waitText(t, 'run-run-timer', /Canceled/)
      await t.gone('cancel-run-timer')
    })
    await t.step('Retry a failed reply: the answer comes below, once', async () => {
      await t.back()
      await t.tap('session-parity-failed')
      await seeText(t, 'The provider interrupted this reply.')
      await t.tap('agents-retry-turn')
      await t.gone('agents-retry-turn')
      await seeText(t, /^The Harness is built on three nouns/, 15000)
      const {nodes} = await t.session.tree()
      const asked = nodes.filter((n) => !n.inactive && n.props.text === 'Summarize the sources.')
      t.check(asked.length === 1, `my message shows ${asked.length} times`)
    })
  },
}
