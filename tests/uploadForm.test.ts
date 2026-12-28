import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  contentTypeFor,
  fileError,
  MAX_FILE_BYTES,
  uploadErrors,
  type UploadValues,
} from '../src/components/knowledge/uploadForm.ts'

const valid: UploadValues = {
  file: { name: 'guide.md', size: 10 },
  title: 'Guide',
  description: '',
  businessUnit: 'unit-1',
  accessLevel: 'public',
  accessGroups: [],
}

test('accepts .txt and .md in any case, with the type the backend expects', () => {
  assert.equal(contentTypeFor('a.TXT'), 'text/plain')
  assert.equal(contentTypeFor('a.b.Md'), 'text/markdown')
  assert.equal(fileError({ name: 'a.md', size: MAX_FILE_BYTES }), undefined)
})

test('refuses other types, empty files and files over 1 MB', () => {
  assert.match(fileError({ name: 'a.pdf', size: 1 })!, /\.txt and \.md/)
  assert.match(fileError({ name: 'txt', size: 1 })!, /\.txt and \.md/)
  assert.match(fileError({ name: 'a.txt', size: 0 })!, /empty/)
  assert.match(fileError({ name: 'a.txt', size: MAX_FILE_BYTES + 1 })!, /1 MB/)
})

test('requires a file, title, business unit and access level', () => {
  const errors = uploadErrors({ ...valid, file: null, title: '  ', businessUnit: '', accessLevel: '' })
  assert.deepEqual(Object.keys(errors), ['file', 'title', 'businessUnit', 'accessLevel'])
})

test('requires groups only for confidential and restricted', () => {
  for (const accessLevel of ['public', 'internal'] as const) {
    assert.deepEqual(uploadErrors({ ...valid, accessLevel }), {})
  }
  for (const accessLevel of ['confidential', 'restricted'] as const) {
    assert.ok(uploadErrors({ ...valid, accessLevel }).accessGroups)
    assert.deepEqual(uploadErrors({ ...valid, accessLevel, accessGroups: ['g'] }), {})
  }
})
