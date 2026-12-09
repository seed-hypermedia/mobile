import {describe, expect, test} from 'bun:test'
import {pageContext} from '../sources'

const UID = 'z6MkfzKMhF9k1oPaQsShWAg8xJzbWf5kaZgn1MkeZvhcAsmB'
const V = 'bafyreidkg762nwgm4dca7pqfn3qyvyvpurr4mmh6wbzlmzinip3vx6gtmq'

describe('Ask page context (ask-about-this-page, Disclosure)', () => {
  test('a web page shares only its HTTP(S) origin and path', () => {
    const c = pageContext('web', 'https://user:secret@example.com:8443/a/b?token=1#frag', '', '', '', '')
    expect(c.ok).toBe(true)
    expect(c.address).toBe('https://example.com:8443/a/b')
    expect(c.lines).not.toContain('secret')
    expect(c.lines).not.toContain('token')
    expect(c.lines).not.toContain('frag')
    expect(c.lines.split('\n')[1]).toBe('URL: https://example.com:8443/a/b')
  })

  test('a web address that cannot be represented safely attaches nothing', () => {
    for (const url of ['javascript:alert(1)', 'not a url', 'file:///etc/passwd', 'data:text/html,hi']) {
      const c = pageContext('web', url, '', '', '', '')
      expect(c.ok).toBe(false)
      expect(c.lines).toBe('')
      expect(c.note).not.toBe('')
    }
  })

  test('a Seed page is pinned to the rendered version, never the address it was opened by', () => {
    const c = pageContext('seed', '', UID, 'protocol/documents', V, `hm://${UID}/protocol/documents`)
    expect(c.address).toBe(`hm://${UID}/protocol/documents?v=${V}`)
    expect(c.lines).not.toContain('Title')
  })

  test('a valid block or range selector is kept after the version, an invalid one is dropped', () => {
    const block = pageContext('seed', '', UID, 'p', V, `hm://${UID}/p?l#abc_12`)
    expect(block.address).toBe(`hm://${UID}/p?v=${V}#abc_12`)
    expect(block.lines).toContain('Focused block: abc_12')
    const range = pageContext('seed', '', UID, 'p', V, `hm://${UID}/p?v=old#abc[2:9]`)
    expect(range.address).toBe(`hm://${UID}/p?v=${V}#abc[2:9]`)
    for (const bad of ['abc[9:2]', 'abc[2:2]', 'a b', 'abc?x=1', 'abc[1:2]extra', '']) {
      const c = pageContext('seed', '', UID, 'p', V, `hm://${UID}/p#${bad}`)
      expect(c.address).toBe(`hm://${UID}/p?v=${V}`)
    }
  })

  test('a Seed page with no rendered version or a malformed address attaches nothing', () => {
    expect(pageContext('seed', '', UID, 'p', '', '').ok).toBe(false)
    expect(pageContext('seed', '', 'not-an-account', 'p', V, '').ok).toBe(false)
    expect(pageContext('seed', '', UID, 'a/../b', V, '').ok).toBe(false)
    expect(pageContext('seed', '', UID, 'a?x', V, '').ok).toBe(false)
  })

  test('a root document has no trailing slash', () => {
    expect(pageContext('seed', '', UID, '', V, '').address).toBe(`hm://${UID}?v=${V}`)
  })
})
