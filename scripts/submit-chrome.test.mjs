import assert from 'node:assert/strict'
import { submitChrome } from './submit-chrome.mjs'

// Also run in the repository's existing Vitest suite.
const { test } = process.env.VITEST ? await import('vitest') : await import('node:test')
const itemId = 'behceldadncjkojneillkiiilldmihln'
const version = '1.10.0'
const zip = Buffer.from('test archive')
const revision = (state, crxVersion) => ({ state, distributionChannels: [{ crxVersion }] })
const live = { publishedItemRevisionStatus: revision('PUBLISHED', '1.9.9') }
const pending = { ...live, submittedItemRevisionStatus: revision('PENDING_REVIEW', version) }
const uploaded = { uploadState: 'SUCCEEDED', crxVersion: version }

function store(...responses) {
  const calls = []
  const request = async (url, options) => {
    calls.push({ url, ...options })
    const next = responses.shift()
    if (next instanceof Error) throw next
    if (next instanceof Response) return next
    return Response.json({ itemId, ...next })
  }
  const submit = () => submitChrome({ publisher: 'publisher-id', token: 'test-only', version, zip, request })
  return { submit, calls }
}

test('uploads the ZIP to kokey and confirms the submitted version is awaiting review', async () => {
  const { submit, calls } = store(live, uploaded, live, { state: 'PENDING_REVIEW' }, pending)
  assert.equal(await submit(), 'PENDING_REVIEW')
  const writes = calls.filter(c => c.method === 'POST')
  const target = `v2/publishers/publisher-id/items/${itemId}`
  assert.equal(writes.length, 2)
  assert.equal(writes[0].url, `https://chromewebstore.googleapis.com/upload/${target}:upload`)
  assert.deepEqual(writes[0].body, zip)
  assert.equal(writes[1].url, `https://chromewebstore.googleapis.com/${target}:publish`)
  assert.deepEqual(JSON.parse(writes[1].body), { publishType: 'DEFAULT_PUBLISH', blockOnWarnings: true })
})

test('reruns distinguish published, pending and staged versions without any write', async () => {
  for (const state of ['PUBLISHED', 'PENDING_REVIEW', 'STAGED']) {
    const status = state === 'PUBLISHED'
      ? { publishedItemRevisionStatus: revision(state, '1.10') }
      : { ...live, submittedItemRevisionStatus: revision(state, version) }
    const { submit, calls } = store(status)
    assert.equal(await submit(), state)
    assert.deepEqual(calls.map(c => c.method), ['GET'])
  }
})

test('blocks conflicting submissions, unverified items, warnings and downgrades', async () => {
  for (const status of [
    { ...live, submittedItemRevisionStatus: revision('PENDING_REVIEW', '1.11.0') },
    { ...live, submittedItemRevisionStatus: revision('REJECTED', version) },
    { ...live, lastAsyncUploadState: 'IN_PROGRESS' },
    { ...live, lastAsyncUploadState: 'FAILED' },
    { ...live, itemId: 'another-item' },
    { ...live, warned: true },
    { publishedItemRevisionStatus: revision('PUBLISHED', '2.0.0') },
    {}
  ]) {
    const { submit, calls } = store(status)
    await assert.rejects(submit)
    assert.deepEqual(calls.map(c => c.method), ['GET'])
  }
})

test('does not publish an async, failed or mismatched upload or race another submission', async () => {
  for (const response of [
    { uploadState: 'IN_PROGRESS' },
    { uploadState: 'FAILED' },
    { ...uploaded, crxVersion: '1.9.8' },
    uploaded
  ]) {
    const conflict = { ...live, submittedItemRevisionStatus: revision('PENDING_REVIEW', '1.11') }
    const { submit, calls } = store(live, response, conflict)
    await assert.rejects(submit)
    assert.equal(calls.filter(c => c.method === 'POST').length, 1)
  }
})

test('does not retry or expose response details if a write cannot be confirmed', async () => {
  const interrupted = store(live, new Error('upload interrupted test-only'))
  await assert.rejects(interrupted.submit, /upload outcome unknown/)
  assert.deepEqual(interrupted.calls.map(c => c.method), ['GET', 'POST'])
  for (const reply of [
    new Error('timeout test-only'), new Response('test-only', { status: 503 }),
    new Response('test-only'), { state: 'PUBLISHED' }
  ]) {
    const { submit, calls } = store(live, uploaded, live, reply, live)
    await assert.rejects(submit, error => !error.message.includes('test-only'))
    assert.equal(calls.filter(c => c.method === 'POST').length, 2)
  }
})
