import type { RegistrationPrefixContext } from '@@/domains/shared/infrastructure/registration-number-field-adapter'
import { toRole, type Role } from '../domain/user-domain'

const userPrefixes: Record<Role, string> = {
  administrator: 'ADM',
  teacher: 'TCH',
  student: 'STD',
  guardian: 'GRD',
}

/**
 * @summary
 * Resolves the registration number prefix for a user based on its role.
 *
 * @param context - Sibling and original document data from a Payload hook.
 * @returns The role prefix, or undefined when the role is invalid.
 *
 * @example
 * ```ts
 * resolveUserRegistrationPrefix({ siblingData: { role: 'student' } }) // 'STD'
 * ```
 */
export function resolveUserRegistrationPrefix({
  siblingData,
  originalDoc,
}: RegistrationPrefixContext): string | undefined {
  const role = toRole(siblingData?.role ?? originalDoc?.role)
  return role ? userPrefixes[role] : undefined
}
