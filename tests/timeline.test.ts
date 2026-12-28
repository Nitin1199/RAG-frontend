import assert from 'node:assert/strict'
import { test } from 'node:test'
import { canDelete, canProcessAgain, formatDuration, stepDelay, stepLabel } from '../src/components/knowledge/timeline.ts'
import type { StatusEntry } from '../src/types/knowledge.ts'

const entry = (status: StatusEntry['status'], at: string, rest: Partial<StatusEntry> = {}): StatusEntry => ({
  status,
  at: `2026-01-01T${at}Z`,
  version: 1,
  event: null,
  byName: '',
  errorMessage: null,
  ...rest,
})

test('names each step', () => {
  assert.equal(stepLabel(entry('PENDING', '10:00:00', { event: 'reindex' })), 'Reindex requested')
  assert.equal(stepLabel(entry('PENDING', '10:00:00', { event: 'new-version' })), 'New version uploaded')
  assert.equal(stepLabel(entry('PROCESSING', '10:00:00')), 'Indexing started')
  assert.equal(stepLabel(entry('DELETED', '10:00:00')), 'Deleted')
})

test('times a step from the one before, but not a request', () => {
  const started = entry('PROCESSING', '10:00:00')
  assert.equal(stepDelay(started, entry('INDEXED', '10:00:41')), '41s')
  assert.equal(stepDelay(started, entry('PENDING', '11:00:00', { event: 'reindex' })), undefined)
  assert.equal(stepDelay(undefined, started), undefined)
})

test('allows actions by status', () => {
  assert.equal(canProcessAgain('PENDING'), false)
  assert.equal(canProcessAgain('FAILED'), true)
  assert.equal(canDelete('PROCESSING'), false)
  assert.equal(canDelete('DELETING'), true)
  assert.equal(formatDuration('2026-01-01T10:00:00Z', '2026-01-01T11:02:00Z'), '1h 2m')
})
