import type { AccessInput } from '@/types/admin'

// The limits mirror the backend's validator, which remains authoritative.
export const LIMITS = { businessUnit: 100, group: 100, groups: 50 }

export function parseAccessForm(
  businessUnit: string,
  isEmployee: boolean,
  groupText: string,
): { value: AccessInput } | { errors: { businessUnit?: string; accessGroups?: string } } {
  const unit = businessUnit.trim()
  const groups = [...new Set(groupText.split(',').map((group) => group.trim()).filter(Boolean))]
  const errors: { businessUnit?: string; accessGroups?: string } = {}

  if (!unit) errors.businessUnit = 'Enter a business unit.'
  else if (unit === 'Unassigned') errors.businessUnit = 'Assign a real business unit.'
  else if (unit.length > LIMITS.businessUnit) errors.businessUnit = `Use at most ${LIMITS.businessUnit} characters.`

  if (groups.length > LIMITS.groups) errors.accessGroups = `Use at most ${LIMITS.groups} groups.`
  else if (groups.some((group) => group.length > LIMITS.group)) {
    errors.accessGroups = `Each group can have at most ${LIMITS.group} characters.`
  }

  if (errors.businessUnit || errors.accessGroups) return { errors }
  return { value: { businessUnit: unit, isEmployee, accessGroups: groups } }
}
