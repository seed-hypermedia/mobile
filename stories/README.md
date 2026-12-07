# Story runs

Every user story of the app (in Ion's space, `/mobile/user-workflows`) has a script here that walks it on the real
iOS app, step by step, as its walkthrough ("How the design supports it") says. `tools/stories/run.mjs` runs them on a
simulator and records each run; `tools/stories/publish.mjs` puts the videos on the [story runs
page](https://seed-hypermedia.github.io/mobile/) and writes a "Validation" section, with the video, on each story's page.
Clipper runs every story after each change to `main` and every night; a failing story becomes a work item for Ion.

## Writing one

`stories/<epic>/<story-slug>.story.mjs`, the same names as the story's path:

```js
// US-ID-03 Switch between my identities.
// https://hyper.media/hm/z6MkpVa5nMUR5ZaUEyV1SE48KTNbwTuHRd83RwLgMKc4nGU3/mobile/user-workflows/identity/switch-identities
export default {
  id: 'US-ID-03',
  title: 'Switch between my identities',
  story: 'mobile/user-workflows/identity/switch-identities',
  async run(t) {
    await t.step('Open my identities', async () => {
      await t.tap('tab-me')
      await t.see('me-empty')
    })
    // …
  },
}
```

- One `t.step(caption, body)` per step of the walkthrough, in order, with a caption a person understands in the video
  (it is burned into the recording). Assert what the story says the person sees: `t.see`, `t.gone`, `t.expectText`.
- Targets are a testId, else the one view whose label or text it is. The app runs at the real current time.
- `t.tap`, `t.type`, `t.back` act like a person, at a pace a viewer can follow. `t.session` is the Exact agent session
  for anything else (`prefer`, `answer`, `tree`).
- Steps the app on `main` does not have yet are `t.pending(caption)`: shown as not built, never failing. The pull
  request that builds a step turns its `pending` into a `step`.
- Each story starts from a fresh install (its own app storage). Create what it needs inside the run: identities from
  the BIP39 test vector or a fixed test key, never a real key. The fixture server (`tools/test-server`) is up during a
  run: the mock vault and activity on `http://127.0.0.1:4790`, the mock agents on `http://127.0.0.1:3058`, and a
  read-only proxy to hyper.media. Reading stories may read public hyper.media documents.
- Stories about people's process (the `team` epic) have no script.

## Running

```sh
bun tools/stories/run.mjs --sim <udid> [--only US-ID-03] [--no-build]
bun tools/stories/publish.mjs            # needs SEED_CLI_KEYFILE with Ion's key; --no-seed for videos only
```

Use a simulator of your own (`xcrun simctl create "Stories iPhone" "iPhone 18 Pro"`). Videos are small (360 px, 12
fps): about 150 KB for a 30-second story.
