import {describe, expect, test} from 'bun:test'
import {parseSeedAddress} from '../../read/address'
import {pinAddress} from '../../read/page-details'
import {pageContext} from '../sources'

const UID = 'z6MkfzKMhF9k1oPaQsShWAg8xJzbWf5kaZgn1MkeZvhcAsmB'
const V = 'bafyreidkg762nwgm4dca7pqfn3qyvyvpurr4mmh6wbzlmzinip3vx6gtmq'
const V2 = 'bafyreihz35ovqpimzth2l2pbqzclhnvlvsqsnia2ntedawqsmutyi6b2su'

describe('Ask page context (ask-about-this-page, Disclosure)', () => {
  test('a loaded web page shares only its committed HTTP(S) origin and path', () => {
    const c = pageContext('web', '', '', 'loaded', 'https://user:secret@example.com:8443/a/b?token=1#frag')
    expect(c.ok).toBe(true)
    expect(c.address).toBe('https://example.com:8443/a/b')
    for (const leak of ['secret', 'token', 'frag', 'user']) expect(c.lines).not.toContain(leak)
    expect(c.lines.split('\n')[1]).toBe('URL: https://example.com:8443/a/b')
  })

  test('a web frame that is loading or failed, or has no committed URL, attaches nothing', () => {
    for (const [state, committed] of [
      ['failed', ''],
      ['failed', 'https://example.com/previous'],
      ['loading', 'https://example.com/previous'],
      ['', ''],
      ['loaded', ''],
    ]) {
      const c = pageContext('web', '', '', state!, committed!)
      expect(c.ok).toBe(false)
      expect(c.lines).toBe('')
      expect(c.note).not.toBe('')
    }
  })

  test('a web address that cannot be represented safely attaches nothing', () => {
    for (const url of ['javascript:alert(1)', 'not a url', 'file:///etc/passwd', 'data:text/html,hi']) {
      const c = pageContext('web', '', '', 'loaded', url)
      expect(c.ok).toBe(false)
      expect(c.lines).toBe('')
    }
  })

  // The reference is exactly the reader's own pinned address, which the reader's parser reads back as the same pinned
  // publication: encoded ranges, subtrees, escaped paths and multi-head versions survive unchanged.
  for (const [name, address, version] of [
    ['an encoded range', `hm://${UID}/p#section%5B2%3A9%5D`, V],
    ['a subtree', `hm://${UID}/p#section+`, V],
    ['an escaped path', `hm://${UID}/prices%2525`, V],
    ['a multi-head version', `hm://${UID}/p?l#block`, `${V}.${V2}`],
    ['a stale version replaced by the rendered one', `hm://${UID}/p?v=${V2}#block`, V],
  ] as const) {
    test(`a Seed page keeps ${name} exactly as the reader pins it`, () => {
      const c = pageContext('seed', address, version, '', '')
      const pinned = pinAddress(address, version)
      expect(c.ok).toBe(true)
      expect(c.address).toBe(pinned)
      expect(c.lines.split('\n')[1]).toBe(`URL: ${pinned}`)
      const mine = parseSeedAddress(c.address)
      const reader = parseSeedAddress(pinned)
      expect(mine).toEqual(reader)
      expect(mine.kind === 'seed' && mine.target.kind === 'publication' && mine.target.version.kind).toBe('pinned')
    })
  }

  test('the exact strings survive: encoded range, subtree, escaped path, both heads', () => {
    expect(pageContext('seed', `hm://${UID}/p#section%5B2%3A9%5D`, V, '', '').address).toBe(
      `hm://${UID}/p?v=${V}#section%5B2%3A9%5D`,
    )
    expect(pageContext('seed', `hm://${UID}/p#section+`, V, '', '').address).toBe(`hm://${UID}/p?v=${V}#section+`)
    expect(pageContext('seed', `hm://${UID}/prices%2525`, V, '', '').address).toBe(`hm://${UID}/prices%2525?v=${V}`)
    expect(pageContext('seed', `hm://${UID}/p`, `${V}.${V2}`, '', '').address).toBe(
      `hm://${UID}/p?v=${encodeURIComponent(`${V}.${V2}`)}`,
    )
  })

  test('a Seed page with no rendered version, no hm address, or a target that is not a publication attaches nothing', () => {
    expect(pageContext('seed', `hm://${UID}/p`, '', '', '').ok).toBe(false)
    expect(pageContext('seed', `https://hyper.media/hm/${UID}/p`, V, '', '').ok).toBe(false)
    expect(pageContext('seed', `hm://${UID}/p/:directory`, V, '', '').ok).toBe(false)
    expect(pageContext('seed', `hm://${UID}/p`, 'not-a-cid', '', '').ok).toBe(false)
  })
})
