import type { AccessLevel } from '../../types/knowledge'

// The limits mirror the backend's validators, which remain authoritative.
export const MAX_TITLE_LENGTH = 200
export const MAX_DESCRIPTION_LENGTH = 1000
export const MAX_GROUPS = 50
const MAX_FILE_NAME_LENGTH = 255
const MB = 1024 * 1024

const FILE_TYPES: Record<string, { contentType: string; maxBytes: number }> = {
  txt: { contentType: 'text/plain', maxBytes: MB },
  md: { contentType: 'text/markdown', maxBytes: MB },
  pdf: { contentType: 'application/pdf', maxBytes: 4 * MB },
  docx: {
    contentType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    maxBytes: 4 * MB,
  },
}

export const ACCEPTED_FILES = Object.keys(FILE_TYPES)
  .map((extension) => `.${extension}`)
  .join(',')
export const FILE_HELP = '.txt or .md up to 1 MB, .pdf or .docx up to 4 MB'

const extensionOf = (name: string) => /\.([^.]+)$/.exec(name)?.[1]?.toLowerCase() ?? ''

// The type the backend expects for this name. Browsers often report none for
// Markdown, which would be refused.
export const contentTypeFor = (name: string): string | undefined => FILE_TYPES[extensionOf(name)]?.contentType

export function fileError(file: { name: string; size: number }): string | undefined {
  const type = FILE_TYPES[extensionOf(file.name)]
  if (!type) return 'Only .txt, .md, .pdf and .docx files are supported.'
  if (file.name.length > MAX_FILE_NAME_LENGTH) return 'The file name is too long.'
  if (file.size === 0) return 'The file is empty.'
  if (file.size > type.maxBytes) return `The file is larger than ${type.maxBytes / MB} MB.`
  return undefined
}

export const needsGroups = (level: AccessLevel | '') => level === 'confidential' || level === 'restricted'

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < MB) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / MB).toFixed(2)} MB`
}

export interface UploadValues {
  file: { name: string; size: number } | null
  title: string
  description: string
  businessUnit: string
  accessLevel: AccessLevel | ''
  accessGroups: string[]
}

export type UploadErrors = Partial<Record<keyof UploadValues, string>>

// In form order, so the first key is the first field to fix.
export function uploadErrors(values: UploadValues): UploadErrors {
  const errors: UploadErrors = {}
  const file = values.file ? fileError(values.file) : 'Choose a file.'
  if (file) errors.file = file

  const title = values.title.trim()
  if (!title) errors.title = 'Enter a title.'
  else if (title.length > MAX_TITLE_LENGTH) errors.title = `Use at most ${MAX_TITLE_LENGTH} characters.`

  if (values.description.trim().length > MAX_DESCRIPTION_LENGTH) {
    errors.description = `Use at most ${MAX_DESCRIPTION_LENGTH} characters.`
  }
  if (!values.businessUnit) errors.businessUnit = 'Select a business unit.'
  if (!values.accessLevel) errors.accessLevel = 'Select an access level.'

  if (needsGroups(values.accessLevel) && values.accessGroups.length === 0) {
    errors.accessGroups = `A ${values.accessLevel} document needs at least one access group.`
  } else if (values.accessGroups.length > MAX_GROUPS) {
    errors.accessGroups = `Use at most ${MAX_GROUPS} groups.`
  }
  return errors
}
