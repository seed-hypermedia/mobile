// US-AGENT-02 Choose my agent server.
// https://hyper.media/hm/z6MkpVa5nMUR5ZaUEyV1SE48KTNbwTuHRd83RwLgMKc4nGU3/mobile/user-workflows/agents/choose-agent-server
// The server is changed with no identity (no request leaves the phone), then a throwaway identity from the BIP39 test
// vector connects to the local mock agents server.
import {MOCK_AGENTS, fixture, TEST_WORDS, expectDisabled, seeText, waitText} from './fixture.mjs'

export default {
  id: 'US-AGENT-02',
  title: 'Choose my agent server',
  story: 'mobile/user-workflows/agents/choose-agent-server',
  async run(t) {
    await t.step('Open Agents with Ask in the toolbar', async () => {
      await fixture('/dev/reset')
      await t.tap('trail-ask')
      await t.expectText('agents-server', 'https://agentic.seed.hyper.mediaChoose an identity to connect')
    })
    await t.pending('Agents opens over the browser with "Done"', 'in review: mobile#2')
    await t.step('Tap the server row: "Agent server" rises with Cancel and Save', async () => {
      await t.tap('agents-server')
      await seeText(t, 'Agent server')
      await seeText(t, 'Cancel')
      await t.see('agents-server-save')
    })
    await t.step('The field holds the current server, with what it is for', async () => {
      await waitText(t, 'agents-server-input', 'https://agentic.seed.hyper.media')
      await seeText(t, 'Your agent server runs conversations and stores their history.')
    })
    await t.step('Not a web address: a red line, the sheet stays open', async () => {
      await t.type('agents-server-input', 'not a URL')
      await t.tap('agents-server-save')
      await t.expectText('agents-server-error', 'Use an http:// or https:// server URL.')
      await t.expectText('agents-server-input', 'not a URL')
    })
    await t.step('"Save" is dimmed while the field is empty', async () => {
      await t.type('agents-server-input', '')
      await expectDisabled(t, 'agents-server-save', true)
    })
    await t.step('Type the new address and tap "Save": the sheet closes', async () => {
      await t.type('agents-server-input', MOCK_AGENTS)
      await t.tap('agents-server-save')
      await t.gone('agents-server-input')
      await t.expectText('agents-server', `${MOCK_AGENTS}Choose an identity to connect`)
    })
    await t.step('With an identity, the new server answers "Online" with its agents', async () => {
      await t.tap('agents-identity')
      await t.tap('me-import')
      await t.type('me-import-text', TEST_WORDS)
      await t.type('me-import-name', 'alice')
      await t.tap('me-import-save')
      await t.expectText('me-current-name', 'alice')
      await t.tap('tab-agents')
      await waitText(t, 'agents-server', `${MOCK_AGENTS}Online`)
      await t.see('agent-mock-agent-1')
    })
    await t.step('Cancel changes nothing', async () => {
      await t.tap('agents-server')
      await t.type('agents-server-input', 'https://elsewhere.example')
      await t.back()
      await waitText(t, 'agents-server', `${MOCK_AGENTS}Online`)
    })
    await t.pending('Close Agents with "Done"', 'in review: mobile#2')
  },
}
