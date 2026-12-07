import {expect, test} from 'bun:test'
import {movePorts} from '../test-ports.mjs'

// tools/test-ports.mjs moves a test file to its run's block of four ports; nothing else in the file changes.
test("loopback URLs on fixture ports move to the run's block, in order, and nothing else moves", () => {
  const file = [
    'type "me-server-input" "http://localhost:4790"',
    'fail fetch "http://127.0.0.1:4790/api/Resource?"',
    'type "site-url" "http://127.0.0.1:4791/hm/x" and HTTP://127.0.0.1:4792/y',
    'expect state agentServer == "http://127.0.0.1:3068"',
    'at "/d/http%3A%2F%2Flocalhost%3A4790%2Fhm%2Fx"',
    'keep http://localhost:11434/v1, https://hyper.media:4790 and 47901',
  ].join('\n')
  expect(movePorts(file, 4800)).toBe(
    [
      'type "me-server-input" "http://localhost:4800"',
      'fail fetch "http://127.0.0.1:4800/api/Resource?"',
      'type "site-url" "http://127.0.0.1:4801/hm/x" and HTTP://127.0.0.1:4802/y',
      'expect state agentServer == "http://127.0.0.1:4803"',
      'at "/d/http%3A%2F%2Flocalhost%3A4800%2Fhm%2Fx"',
      'keep http://localhost:11434/v1, https://hyper.media:4790 and 47901',
    ].join('\n'),
  )
})
