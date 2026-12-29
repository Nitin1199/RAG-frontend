import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  contentTypeFor,
  fileError,
  formatFileSize,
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

const MB = 1024 * 1024
const types = [
  ['a.TXT', 'text/plain', 1],
  ['a.b.Md', 'text/markdown', 1],
  ['a.PDF', 'application/pdf', 4],
  ['a.Docx', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 4],
] as const

test('accepts each type in any case, with the type the backend expects, up to its limit', () => {
  for (const [name, contentType, limit] of types) {
    assert.equal(contentTypeFor(name), contentType)
    assert.equal(fileError({ name, size: limit * MB }), undefined)
    assert.equal(fileError({ name, size: limit * MB + 1 }), `The file is larger than ${limit} MB.`)
  }
})

test('refuses other types and empty files', () => {
  for (const name of ['a.doc', 'a.pdf.exe', 'txt']) {
    assert.match(fileError({ name, size: 1 })!, /\.txt, \.md, \.pdf and \.docx/)
  }
  assert.match(fileError({ name: 'a.pdf', size: 0 })!, /empty/)
})

test('formats sizes in bytes, KB and MB', () => {
  assert.equal(formatFileSize(512), '512 B')
  assert.equal(formatFileSize(1536), '1.5 KB')
  assert.equal(formatFileSize(3 * MB), '3.00 MB')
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
