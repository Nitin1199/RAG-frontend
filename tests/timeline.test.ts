import assert from 'node:assert/strict'
import { test } from 'node:test'
import { canDelete, canProcessAgain, formatDuration, timeline, type TimedDocument } from '../src/components/knowledge/timeline.ts'

const base: TimedDocument = {
  status: 'INDEXED',
  versionUploadedAt: '2026-01-01T10:00:00Z',
  queuedAt: null,
  indexingStartedAt: '2026-01-01T10:00:08Z',
  indexedAt: '2026-01-01T10:00:49Z',
  failedAt: null,
  deletedAt: null,
}
const summary = (document: TimedDocument) =>
  timeline(document).map(({ label, state, note }) => [label, state, note])

test('shows waiting and processing durations', () => {
  assert.deepEqual(summary(base), [
    ['Uploaded', 'done', undefined],
    ['Indexing started', 'done', 'waited 8s'],
    ['Indexed', 'done', 'took 41s'],
  ])
})

test('measures the wait after a reindex from the request', () => {
  const steps = summary({ ...base, queuedAt: '2026-01-01T10:00:05Z' })
  assert.deepEqual(steps[2], ['Indexing started', 'done', 'waited 3s'])
})

test('shows what has not happened yet', () => {
  const pending = summary({ ...base, status: 'PENDING', indexingStartedAt: null, indexedAt: null })
  assert.deepEqual(pending.map((step) => step[1]), ['done', 'active', 'waiting'])
})

test('says when a time was not recorded', () => {
  const steps = summary({ ...base, indexingStartedAt: null })
  assert.deepEqual(steps[1], ['Indexing started', 'done', 'Not recorded'])
})

test('shows failure and deletion', () => {
  const failed = summary({ ...base, status: 'FAILED', indexedAt: null, failedAt: '2026-01-01T10:02:13Z' })
  assert.deepEqual(failed.at(-1), ['Failed', 'failed', 'took 2m 5s'])
  const deleted = summary({ ...base, status: 'DELETED', deletedAt: '2026-01-02T10:00:00Z' })
  assert.equal(deleted.at(-1)![0], 'Deleted')
})

test('allows actions by status', () => {
  assert.equal(canProcessAgain('PENDING'), false)
  assert.equal(canProcessAgain('FAILED'), true)
  assert.equal(canDelete('PROCESSING'), false)
  assert.equal(canDelete('DELETING'), true)
  assert.equal(formatDuration('2026-01-01T10:00:00Z', '2026-01-01T11:02:00Z'), '1h 2m')
})
