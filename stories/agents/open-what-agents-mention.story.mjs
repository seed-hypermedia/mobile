// US-AGENT-10 Open documents and links an agent refers to.
// https://hyper.media/hm/z6MkpVa5nMUR5ZaUEyV1SE48KTNbwTuHRd83RwLgMKc4nGU3/mobile/user-workflows/agents/open-what-agents-mention
// A triggered conversation on the mock agents server whose reply read a document; the identity is a throwaway one.
import {seeText, tapButtonText, useMockAgents} from './fixture.mjs'

export default {
  id: 'US-AGENT-10',
  title: 'Open documents and links an agent refers to',
  story: 'mobile/user-workflows/agents/open-what-agents-mention',
  url: '/agents-test',
  async run(t) {
    await t.step('Open a conversation whose reply read a document', async () => {
      await useMockAgents(t, '/dev/reset', ['/dev/parity'])
      await t.tap('agent-mock-agent-1')
      await t.tap('session-parity-trigger')
      await t.see('message-parity-trigger-2-part-2', 15000)
    })
    await t.pending('Find a document link in a reply, in the brand colour', 'no mock reply carries an hm:// link')
    await t.pending('Tap the link: it opens as a Seed page', 'no mock reply carries an hm:// link')
    await t.step('Or open the tool card: "Input", "Output", "Open source"', async () => {
      await t.expectText('source-parity-trigger-2-part-1', 'hm doc')
      await t.tap('tool-parity-trigger-2-part-1')
      await t.see('tool-detail-parity-trigger-2-part-1')
      await t.expectText('tool-input-label-parity-trigger-2-part-1', 'Input')
      await t.expectText('tool-output-label-parity-trigger-2-part-1', 'Output')
      await seeText(t, 'Open source')
    })
    await t.step('Tap "Open source": a web address opens outside the app', async () => {
      await t.session.logs()
      await tapButtonText(t, 'Open source')
      const {lines} = await t.session.logs()
      t.check(lines.some((l) => /openURL\(?"?https:\/\/hyper\.media\/research/.test(l)), 'Open source did not open https://hyper.media/research')
      await t.see('tool-detail-parity-trigger-2-part-1')
    })
    await t.pending('"Open source" on a Seed (hm://) source opens it as a Seed page', 'the mock\'s sources are web addresses')
    await t.pending('Back, Share, bookmark and Page details work as on any page', 'Page details in review: mobile#1')
    await t.step('Return to the conversation: Agents kept it open', async () => {
      await t.tap('tab-read')
      await t.tap('tab-agents')
      await t.see('message-parity-trigger-2-part-2')
    })
    await t.pending('Ask in the toolbar reopens Agents on the conversation', 'in review: mobile#2')
    await t.step('Variation: a handed-off conversation opens inside Agents', async () => {
      await t.back()
      await t.tap('session-parity-parent')
      await t.tap('tool-child-parity-parent-1')
      await t.expectText('agents-chat-title', 'Read the sources')
      await t.back()
      await t.expectText('agents-chat-title', 'Research plan')
    })
  },
}
