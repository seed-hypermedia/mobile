#!/usr/bin/env bun
// Publishes a story run (tools/stories/run.mjs) for people to watch.
//
//   bun tools/stories/publish.mjs [--out <dir>] [--no-pages] [--no-seed]
//
// 1. GitHub Pages: replaces the `story-videos` branch of seed-hypermedia/mobile with this run's videos, posters,
//    results.json and an index.html gallery (https://seed-hypermedia.github.io/mobile/).
// 2. Hypermedia: writes a "Validation" section on each story's page in Ion's space with the result, each step, the
//    poster and the video (embedded when small enough to serve, else linked). Signed with SEED_CLI_KEYFILE, which must
//    be Ion's key: Ion's own edits do not wake Ion's story trigger, so publishing a run does not start story work.
import {spawnSync} from 'node:child_process'
import {copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join, resolve} from 'node:path'

const app = resolve(import.meta.dirname, '../..')
const args = process.argv.slice(2)
const out = resolve(args.includes('--out') ? args[args.indexOf('--out') + 1] : join(app, 'target/stories'))
const run = JSON.parse(readFileSync(join(out, 'results.json'), 'utf8'))
const REPO = 'seed-hypermedia/mobile'
const PAGES = 'https://seed-hypermedia.github.io/mobile'
const SPACE = 'hm://z6MkpVa5nMUR5ZaUEyV1SE48KTNbwTuHRd83RwLgMKc4nGU3/'
const WEB = 'https://hyper.media/hm/z6MkpVa5nMUR5ZaUEyV1SE48KTNbwTuHRd83RwLgMKc4nGU3/'
// Files the gateway serves today are single IPFS blocks: keep an embedded video under one block.
const EMBED_MAX = 250_000
const seedCli = process.env.SEED_CLI ?? 'seed-cli'

const sh = (cmd, cmdArgs, opts = {}) => {
  const r = spawnSync(cmd, cmdArgs, {encoding: 'utf8', ...opts})
  if (r.status !== 0) throw new Error(`${cmd} ${cmdArgs.slice(0, 3).join(' ')}: ${(r.stderr || r.stdout || '').slice(-600)}`)
  return (r.stdout || '').trim()
}
const html = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const when = (iso) => iso.replace('T', ' ').slice(0, 16) + ' UTC'
const short = run.commit.slice(0, 7)

function pages() {
  const dir = mkdtempSync(join(tmpdir(), 'story-videos-'))
  try {
    for (const r of run.results) {
      for (const f of [r.video, r.poster]) if (f) copyFileSync(join(out, f), join(dir, f))
      // Step screenshots, for design review: <ID>/<n>.jpg.
      for (const s of r.steps) if (s.shot && existsSync(join(out, s.shot))) {
        mkdirSync(join(dir, r.id), {recursive: true})
        copyFileSync(join(out, s.shot), join(dir, s.shot))
      }
    }
    copyFileSync(join(out, 'results.json'), join(dir, 'results.json'))
    const passed = run.results.filter((r) => r.status === 'pass').length
    const cards = run.results
      .map(
        (r) => `<article class="${r.status}" id="${r.id}">
  <video src="${r.video}" poster="${r.poster}" controls preload="none" playsinline></video>
  <h2><span>${r.status === 'pass' ? 'Passed' : 'Failed'}</span> ${html(r.id)}</h2>
  <p><a href="${WEB}${r.story}">${html(r.title)}</a></p>
  <ol>${r.steps.map((s) => `<li class="${s.ok ? 'ok' : s.error ? 'bad' : 'skip'}">${html(s.caption)}${s.error ? `<br><small>${html(s.error)}</small>` : ''}</li>`).join('')}</ol>
  ${r.error && !r.steps.some((s) => s.error) ? `<p class="err">${html(r.error)}</p>` : ''}
</article>`,
      )
      .join('\n')
    writeFileSync(
      join(dir, 'index.html'),
      `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Seed Mobile story runs</title><style>
:root{color-scheme:light dark;--bg:#f6f7f8;--card:#fff;--fg:#1c1d1f;--muted:#6b7075;--ok:#1a7f37;--bad:#cf222e}
@media (prefers-color-scheme:dark){:root{--bg:#111214;--card:#1c1d20;--fg:#e8e9ea;--muted:#9a9ea3;--ok:#4ac26b;--bad:#ff7b72}}
body{margin:0;background:var(--bg);color:var(--fg);font:15px/1.45 -apple-system,system-ui,sans-serif}
header{padding:24px 16px 8px;max-width:1200px;margin:auto}h1{margin:0 0 4px;font-size:24px}header p{margin:0;color:var(--muted)}
main{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:16px;padding:16px;max-width:1200px;margin:auto}
article{background:var(--card);border-radius:14px;padding:12px;box-shadow:0 1px 2px #0002}video{width:100%;border-radius:10px;background:#000;aspect-ratio:9/19.5}
h2{font-size:15px;margin:10px 0 2px}h2 span{font-size:12px;padding:2px 7px;border-radius:9px;color:#fff;background:var(--ok);margin-right:6px}
.fail h2 span{background:var(--bad)}article p{margin:0 0 6px}a{color:inherit}ol{margin:6px 0 0;padding-left:20px;color:var(--muted);font-size:13px}
li.bad{color:var(--bad)}li.skip{opacity:.5}.err{color:var(--bad);font-size:13px}
</style></head><body><header><h1>Seed Mobile story runs</h1>
<p>${passed} of ${run.results.length} stories passed · ${when(run.date)} · <a href="https://github.com/${REPO}/commit/${run.commit}">${short}</a> · each video is the iOS app walking one user story, step by step</p></header>
<main>
${cards}
</main></body></html>
`,
    )
    sh('git', ['init', '-q', '-b', 'story-videos'], {cwd: dir})
    sh('git', ['add', '-A'], {cwd: dir})
    sh('git', ['-c', 'user.name=Seed story runner', '-c', 'user.email=story-runner@users.noreply.github.com', 'commit', '-q', '-m', `Story run at ${short}`], {cwd: dir})
    sh('git', ['push', '-q', '-f', `https://github.com/${REPO}.git`, 'HEAD:refs/heads/story-videos'], {cwd: dir})
    console.log(`pages: ${PAGES}/`)
  } finally {
    rmSync(dir, {recursive: true, force: true})
  }
}

/** The page's markdown with its Validation section replaced (or added before the Trace section). */
function withValidation(page, r) {
  const video = join(out, r.video ?? '')
  const embed = r.video && readFileSync(video).length <= EMBED_MAX
  const lines = [
    '# Validation',
    '',
    `**${r.status === 'pass' ? 'Passed' : 'Failed'}** on the iOS simulator, ${when(r.date)}, app at [\`${short}\`](https://github.com/${REPO}/commit/${r.commit}). An automatic run walks this story step by step on every change to the app and every night, and records it. [Watch it with the other stories](${PAGES}/#${r.id}). Script: [\`${r.script}\`](https://github.com/${REPO}/blob/${r.commit}/${r.script}).`,
    '',
  ]
  // The block-type marker of Seed's markdown dialect (hypermedia/build/markdown-dialect.md) makes it a Video block.
  // seed-cli uploads file:// media only for images: the first write uploads the video as an image, the second turns the
  // block into a Video with the uploaded link, in the dialect's link form for a Video (see seed()).
  if (embed) lines.push(r.videoLink ? `[Video](${r.videoLink}) <!-- id:runvideo type:Video attrs:{"width":320} -->` : `![The recorded run of ${r.id}: ${r.title}](file://${video}) <!-- id:runupload attrs:{"width":320} -->`, '')
  else if (r.poster) lines.push(`![The end of the recorded run of ${r.id}. The video is on the story runs page.](file://${join(out, r.poster)}) <!-- id:runposter attrs:{"width":320} -->`, '')
  lines.push('| Step | Result |', '| --- | --- |')
  for (const s of r.steps) lines.push(`| ${s.n}. ${s.caption.replace(/\|/g, '\\|')} | ${s.ok ? 'passed' : s.pending ? 'not built yet' : s.error ? `failed: ${s.error.replace(/\|/g, '\\|').replace(/\n/g, ' ')}` : 'not reached'} |`)
  if (r.error && !r.steps.some((s) => s.error)) lines.push('', `The run stopped: ${r.error.replace(/\n/g, ' ')}`)
  const section = lines.join('\n') + '\n\n'
  const existing = /^# Validation\b[\s\S]*?(?=^# |(?![\s\S]))/m
  if (existing.test(page)) return page.replace(existing, section)
  return /^# Trace\b/m.test(page) ? page.replace(/^# Trace\b/m, section + '# Trace') : page.trimEnd() + '\n\n' + section
}

/** The link of the block with this id, anywhere in a document's content. */
function linkOf(blocks, blockId) {
  for (const b of blocks) {
    if (b.block?.id === blockId) return b.block.link || null
    const inner = linkOf(b.children ?? [], blockId)
    if (inner) return inner
  }
  return null
}

function seed() {
  if (!process.env.SEED_CLI_KEYFILE) throw new Error("SEED_CLI_KEYFILE (Ion's key) is required to write story pages")
  const dir = mkdtempSync(join(tmpdir(), 'story-pages-'))
  try {
    for (const r of run.results) {
      const id = SPACE + r.story
      const page = sh(seedCli, ['document', 'get', id], {cwd: tmpdir()})
      if (!page.startsWith('---')) throw new Error(`${r.story}: could not read the page`)
      const file = join(dir, `${r.id}.md`)
      writeFileSync(file, withValidation(page, r))
      sh(seedCli, ['document', 'update', id, '-f', file], {cwd: tmpdir(), env: process.env})
      const uploaded = linkOf(JSON.parse(sh(seedCli, ['document', 'get', id, '--json'], {cwd: tmpdir()})).document?.content ?? [], 'runupload')
      if (uploaded) {
        writeFileSync(file, withValidation(sh(seedCli, ['document', 'get', id], {cwd: tmpdir()}), {...r, videoLink: uploaded}))
        sh(seedCli, ['document', 'update', id, '-f', file], {cwd: tmpdir(), env: process.env})
      }
      console.log(`page: ${r.id} ${r.status}`)
      spawnSync('sleep', ['3'])
    }
  } finally {
    rmSync(dir, {recursive: true, force: true})
  }
}

if (!args.includes('--no-pages')) pages()
if (!args.includes('--no-seed')) seed()
