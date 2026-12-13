// Submit an existing kokey Chrome Web Store item. Never retry a write whose
// outcome is unknown. The dashboard may already have a draft or submission.
import { readFile } from 'node:fs/promises'

const ITEM = 'behceldadncjkojneillkiiilldmihln'
const ORIGIN = 'https://chromewebstore.googleapis.com'

// Chrome compares up to four numeric components, padding missing ones with 0.
function versionKey(value) {
  const parts = typeof value === 'string' ? value.split('.') : []
  if (
    parts.length > 4 || !parts.some(p => Number(p) > 0) ||
    parts.some(p => !/^(0|[1-9]\d{0,4})$/.test(p) || Number(p) > 65535)
  ) throw new Error('Invalid or missing extension version.')
  return parts.map(p => p.padStart(5, '0')).join('').padEnd(20, '0')
}

function versions(revision) {
  const channels = revision?.distributionChannels
  if (!Array.isArray(channels) || !channels.length) {
    throw new Error('Cannot verify the Chrome release channels.')
  }
  return channels.map(channel => versionKey(channel?.crxVersion))
}

function currentState(status, target) {
  if (status.takenDown || status.warned) throw new Error('Resolve the store policy notice first.')
  if (status.lastAsyncUploadState && !['SUCCEEDED', 'NOT_FOUND'].includes(status.lastAsyncUploadState)) {
    throw new Error('A previous asynchronous upload is unresolved.')
  }
  const submitted = status.submittedItemRevisionStatus
  if (submitted) {
    if (['PENDING_REVIEW', 'STAGED'].includes(submitted.state) &&
        versions(submitted).every(v => v === target)) return submitted.state
    throw new Error('Another submission or an unresolved review needs attention.')
  }
  const published = status.publishedItemRevisionStatus
  if (published?.state !== 'PUBLISHED') throw new Error('Cannot verify the published item.')
  const active = versions(published)
  if (active.includes(target)) return 'PUBLISHED'
  if (active.some(v => v > target)) throw new Error('A newer version is already published.')
  return null
}

export async function submitChrome({ publisher, token, version, zip, request = fetch }) {
  if (!publisher || !/^[\w-]+$/.test(publisher) || !token?.trim()) {
    throw new Error('Set CWS_PUBLISHER_ID and CWS_ACCESS_TOKEN.')
  }
  if (!zip?.length) throw new Error('Missing extension ZIP.')
  const target = versionKey(version)
  const name = `publishers/${publisher}/items/${ITEM}`

  async function call(action, body, type) {
    const path = action === 'upload' ? '/upload/v2' : '/v2'
    const headers = { Authorization: `Bearer ${token}` }
    if (type) headers['Content-Type'] = type
    let response, result
    try {
      response = await request(`${ORIGIN}${path}/${name}:${action}`, {
        method: body ? 'POST' : 'GET', headers, body,
        redirect: 'error', signal: AbortSignal.timeout(60_000)
      })
      if (response.ok) result = await response.json()
    } catch {
      // Network exceptions and response bodies can contain sensitive data.
      throw new Error(`Chrome ${action} outcome unknown.`)
    }
    if (!response.ok) throw new Error(`Chrome ${action} failed (HTTP ${response.status}).`)
    if (result?.itemId !== ITEM || (result.name && result.name !== name)) {
      throw new Error('Cannot verify the store item.')
    }
    return result
  }

  const status = async () => currentState(await call('fetchStatus'), target)
  const existing = await status()
  if (existing) return existing

  const upload = await call('upload', zip, 'application/zip')
  // An async upload has no reliable draft version in fetchStatus. A previous
  // successful upload alone is insufficient evidence to publish a draft.
  if (upload.uploadState !== 'SUCCEEDED' || upload.crxVersion !== version) {
    throw new Error('Upload incomplete or version unverified. Check the draft before publishing.')
  }
  const concurrent = await status()
  if (concurrent) return concurrent
  const submission = await call('publish', JSON.stringify({
    publishType: 'DEFAULT_PUBLISH', blockOnWarnings: true
  }), 'application/json')
  if (!['PENDING_REVIEW', 'STAGED', 'PUBLISHED'].includes(submission.state)) {
    throw new Error('Unconfirmed submission state.')
  }
  const confirmed = await status()
  if (!confirmed) throw new Error('Submission sent but the requested version is not confirmed.')
  return confirmed
}

if (import.meta.main) {
  const [, , path, version] = process.argv
  try {
    if (process.argv.length !== 4) throw new Error('Usage: node scripts/submit-chrome.mjs <zip-path> <version>')
    const zip = await readFile(path).catch(() => { throw new Error('Cannot read the extension ZIP.') })
    const state = await submitChrome({
      publisher: process.env.CWS_PUBLISHER_ID, token: process.env.CWS_ACCESS_TOKEN, version, zip
    })
    console.log(`Chrome Web Store ${version} — ${state}`)
  } catch (error) {
    console.error(error.message, 'Check the Chrome Web Store dashboard before retrying.')
    process.exitCode = 1
  }
}
