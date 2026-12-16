// Preload for tools/testflight-verify.test.mjs: runs the verifier against a fake App Store Connect on a fake clock.
// Each 30 s wait advances the clock at once instead of sleeping. The build is processed (VALID) from the start but
// reaches internal testers only at minute FAKE_RELEASE_MIN, the delayed release seen on 2899.19.24, 2899.20.59 and
// 2901.14.47. On exit it prints the fake minute of the last poll as `fake-asc last-poll-min=<n>`.
const realSetTimeout = globalThis.setTimeout
const start = Date.now()
let now = start
const minutes = () => (now - start) / 60_000
const releaseMin = Number(process.env.FAKE_RELEASE_MIN)
let lastPollMin = -1

Date.now = () => now
globalThis.setTimeout = (fn, ms = 0, ...args) => {
  now += ms
  return realSetTimeout(fn, 0, ...args)
}
globalThis.fetch = async (input) => {
  const url = new URL(String(input))
  if (url.origin !== 'https://api.appstoreconnect.apple.com') throw new Error(`unexpected request to ${url.origin}`)
  if (url.pathname === '/v1/apps') {
    const bundleId = url.searchParams.get('filter[bundleId]')
    return Response.json({data: [{type: 'apps', id: 'fake-app', attributes: {bundleId}}]})
  }
  if (url.pathname === '/v1/builds') {
    lastPollMin = minutes()
    const internalBuildState = lastPollMin >= releaseMin ? 'IN_BETA_TESTING' : 'READY_FOR_BETA_SUBMISSION'
    return Response.json({
      data: [{type: 'builds', id: 'fake-build', attributes: {processingState: 'VALID'}}],
      included: [{type: 'buildBetaDetails', id: 'fake-detail', attributes: {internalBuildState}}],
    })
  }
  return new Response('not found', {status: 404})
}
process.on('exit', () => console.log(`fake-asc last-poll-min=${lastPollMin}`))
