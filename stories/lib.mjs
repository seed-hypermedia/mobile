// The driver a story script receives. A story script is a person's walk through one user story on the real iOS app:
// each `step` is one numbered step of the story's walkthrough, shown as a caption in the recorded video.
/** Real-time pause so the recording shows each screen long enough to watch. */
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

/** Thrown by `t.check` and the `see`/`text` helpers: the app did not show what the story says it shows. */
export class StoryFailure extends Error {}

/**
 * Builds the `t` a story's `run(t)` receives.
 * `session` is an Exact agent session and `textOf` Exact's text reader; `clockStart` is the recording's start (ms since
 * epoch); `pace` is the pause after each action, in ms.
 */
export function driver(session, {textOf, clockStart, pace = 900, snap = null}) {
  const steps = []
  let current = null

  async function settle() {
    await session.clock('settle')
    await session.clock('data')
    await session.clock('settle')
  }
  async function nodes() {
    return (await session.tree()).nodes
  }
  /** Evidence for design review: a screenshot and the visible words at the end of a step. */
  async function capture(step) {
    try {
      if (snap) step.shot = await snap(step.n)
      const all = await nodes()
      const words = new Set()
      for (const node of all) {
        for (const value of [node.props?.text, node.props?.label, node.props?.['aria-label'], node.props?.value, node.props?.placeholder])
          if (typeof value === 'string' && value.trim()) words.add(value.trim())
      }
      step.texts = [...words].slice(0, 300)
    } catch {}
  }
  /** Waits up to `ms` for a target to be on screen: a testId, else the one view whose label or text it is. Returns its node or null. */
  async function waitFor(target, ms = 8000) {
    const deadline = Date.now() + ms
    do {
      await settle()
      const all = await nodes()
      const node = await session.find(target, false, true, all)
      if (node) return {node, all}
      await sleep(250)
    } while (Date.now() < deadline)
    return null
  }

  const t = {
    session,
    settle,
    /** One step of the walkthrough. The caption is what the video shows while it runs. */
    async step(caption, body) {
      current = {n: steps.length + 1, caption, start: Date.now() - clockStart, ok: false}
      steps.push(current)
      try {
        await body()
        await sleep(pace)
        current.ok = true
        await capture(current)
      } catch (error) {
        current.error = String(error?.message ?? error).slice(0, 500)
        await capture(current)
        await sleep(1500)
        throw error
      } finally {
        current.end = Date.now() - clockStart
      }
    },
    /**
     * A step the story's walkthrough describes but the app on main does not have yet ("Designed, not built" or only in
     * an open pull request). It is shown in the video as not built and does not fail the run. Replace it with a real
     * `step` in the pull request that builds it.
     */
    async pending(caption, why = 'not built yet') {
      const at = Date.now() - clockStart
      steps.push({n: steps.length + 1, caption: `${caption} (${why})`, start: at, end: at + 1800, ok: false, pending: true})
      await sleep(1800)
    },
    async tap(target) {
      const found = await waitFor(target)
      if (!found) throw new StoryFailure(`nothing to tap: "${target}" is not on screen`)
      await session.tap(target)
      await settle()
      await sleep(pace)
    },
    async type(target, text) {
      if (!(await waitFor(target))) throw new StoryFailure(`nothing to type into: "${target}" is not on screen`)
      await session.type(target, text)
      await settle()
      await sleep(pace / 2)
    },
    async back() {
      await session.back()
      await settle()
      await sleep(pace)
    },
    /** Asserts a target is on screen. */
    async see(target, ms) {
      if (!(await waitFor(target, ms))) throw new StoryFailure(`expected "${target}" on screen`)
    },
    /** Asserts a target is not on screen. */
    async gone(target) {
      await settle()
      if (await session.find(target, false, true, await nodes())) throw new StoryFailure(`expected "${target}" gone`)
    },
    /** The text of a target, after waiting for it. */
    async text(target) {
      const found = await waitFor(target)
      if (!found) throw new StoryFailure(`expected "${target}" on screen`)
      return textOf(found.all, found.node)
    },
    /** Asserts the text of a target equals, or matches, what the story says. */
    async expectText(target, expected) {
      const actual = await t.text(target)
      const ok = expected instanceof RegExp ? expected.test(actual) : actual === expected
      if (!ok) throw new StoryFailure(`"${target}" shows "${actual}", expected ${expected instanceof RegExp ? expected : `"${expected}"`}`)
    },
    check(condition, message) {
      if (!condition) throw new StoryFailure(message)
    },
    pause: sleep,
  }
  return {t, steps}
}
