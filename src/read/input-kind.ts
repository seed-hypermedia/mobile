// pkg:read — What typed text in Search and go is, decided once and used everywhere: by the Search request
// (search-go.ts), by the submission path (open-site.ts), and by the sheet's view, which reads it from the readSearch
// answer (search-go.contract's sgKind mirrors it only for the instant before that answer arrives).

/**
 * The kind of typed text:
 * - `link`: it has a scheme (`https://…`, `hm:…`), even with spaces in it. Opened (and refused if invalid), never searched.
 * - `address`: a schemeless host with something after it: a path (even a bare `/`), a non-empty query or fragment, or a
 *   port (`example.com/a b?x#y`, `localhost:4790/page`, `intranet/`, `bücher/katalog`, `intranet?q=1`, `wiki#intro`).
 *   The host may be internationalized; spaces may follow it. Opened, never searched.
 * - `host`: a bare dotted host (`hyper.media`): offered to open, and also searched as words.
 * - `malformed`: shaped like an address (a host-like first word with a dot, a colon, or a path, query or fragment
 *   after it) that Browse cannot parse (`localhost:99999/x`, `exa%mple.com/x`). Never searched, and not offered
 *   Open or Browse: the sheet says it cannot be opened.
 * - `words`: everything else, including a word ending in `?` or `#`. Searched.
 * - `''`: nothing typed.
 */
export type InputKind = '' | 'link' | 'address' | 'host' | 'malformed' | 'words'

/**
 * The hostname Browse would open for schemeless `value`: the same URL parsing and hostname normalization as
 * open-site.ts (`new URL('https://' + value)`, after NFC), so an internationalized dot (。．｡), a decomposed accent or
 * an IDNA label is read exactly as Browse reads it. Null when Browse could not parse it.
 */
function browseHost(value: string): string | null {
  try {
    return new URL(`https://${value.normalize('NFC')}`).hostname || null
  } catch {
    return null
  }
}

/** Classifies trimmed typed text; see InputKind. */
export function inputKind(input: string): InputKind {
  const value = input.trim()
  if (!value) return ''
  if (value.includes('://') || value.toLowerCase().startsWith('hm:')) return 'link'
  const cut = Math.min(...['/', '?', '#'].map((c) => value.indexOf(c)).filter((i) => i >= 0), value.length)
  const host = value.slice(0, cut)
  if (host === '' || /\s/.test(host)) return 'words'
  const qualified = value[cut] === '/' || cut < value.length - 1
  const hostname = browseHost(value)
  // "Looks like an address" is decided apart from "can be opened": a host-like shape Browse cannot parse is never
  // sent to Search either.
  if (!hostname) return host.includes('.') || host.includes(':') || (cut < value.length && qualified) ? 'malformed' : 'words'
  // A dotted host as Browse normalizes it (hyper.media, bücher。example, café.example), or any host with a port.
  if (hostname.includes('.') || host.includes(':')) return cut === value.length && !host.includes(':') ? 'host' : 'address'
  // A single-label host: followed by a path (a `/`, even with nothing after it), or by a non-empty query or fragment.
  // A bare trailing `?` or `#` ends a word ("what?", "c#"); one word alone is words.
  return cut < value.length && qualified ? 'address' : 'words'
}

/** Whether the kind is offered Open (and, for a schemeless or web link, Browse). */
export const isAddressKind = (kind: InputKind) => kind === 'link' || kind === 'address' || kind === 'host'
/** Whether the kind may reach Seed Search. */
export const isSearchedKind = (kind: InputKind) => kind === 'host' || kind === 'words'
