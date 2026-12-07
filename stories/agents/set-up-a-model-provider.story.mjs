// US-AGENT-03 Set up a model provider.
// https://hyper.media/hm/z6MkpVa5nMUR5ZaUEyV1SE48KTNbwTuHRd83RwLgMKc4nGU3/mobile/user-workflows/agents/set-up-a-model-provider
// Only a fixture key ("fixture-only-not-a-real-key") is typed, and only to the local mock agents server.
import {expectDisabled, seeText, useMockAgents, waitText} from './fixture.mjs'

export default {
  id: 'US-AGENT-03',
  title: 'Set up a model provider',
  story: 'mobile/user-workflows/agents/set-up-a-model-provider',
  url: '/agents-test',
  async run(t) {
    await t.step('Use a throwaway identity on the mock agent server', async () => {
      await useMockAgents(t)
      await t.tap('tab-read')
    })
    await t.step('Open Agents with Ask in the toolbar', async () => {
      await t.tap('trail-ask')
      await t.see('agents-providers')
    })
    await t.pending('Agents opens over the browser with "Done"', 'in review: mobile#2')
    await t.step('Tap "Model providers": the sheet rises with "Done"', async () => {
      await t.tap('agents-providers')
      await seeText(t, 'Model providers')
      await t.see('agents-providers-close')
    })
    await t.step('Read "Configured": each provider with its type', async () => {
      await seeText(t, 'Configured')
      await t.expectText('provider-mock-provider', /^Mock provider/)
    })
    await t.step('The type starts on Anthropic; pick Ollama and the name follows', async () => {
      await t.expectText('agents-provider-name', 'Anthropic')
      await t.type('agents-provider-type', 'ollama')
      await waitText(t, 'agents-provider-name', 'Ollama')
    })
    await t.step('Check the address: Ollama shows a Base URL field', async () => {
      await t.expectText('agents-provider-url', 'http://localhost:11434/v1')
    })
    await t.step('Paste the key: hidden, and optional for Ollama', async () => {
      const key = (await t.session.tree()).nodes.find((n) => !n.inactive && n.props.testId === 'agents-provider-key')
      t.check(key?.props.placeholder === 'API key (optional)', `the key field's hint is "${key?.props.placeholder}"`)
      await t.type('agents-provider-key', 'fixture-only-not-a-real-key')
    })
    await t.step('Tap "Save provider": back on Agents; it is now configured', async () => {
      await expectDisabled(t, 'agents-provider-save', false)
      await t.tap('agents-provider-save')
      await t.gone('agents-provider-save')
      await t.see('agents-placeholder')
      await t.tap('agents-providers')
      await t.expectText('provider-Ollama', /^Ollama/)
      await t.tap('agents-providers-close')
    })
    await t.step('Use it: New agent lists the provider', async () => {
      await t.tap('agents-new')
      await t.see('agents-provider-Ollama')
      await t.tap('agents-create-close')
    })
  },
}
