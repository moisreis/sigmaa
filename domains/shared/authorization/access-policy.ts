import type { Access, Where } from 'payload'
import { toRole } from '@@/domains/identity/domain/user-domain'
import type { AppUser } from './role-policy'

export type { AppRole, AppUser } from './role-policy'

/**
 * @summary
 * Normalizes an unknown authenticated user into an application user.
 *
 * @param user - Raw user from Payload or session.
 * @returns The normalized user, or null.
 *
 * @example
 * ```ts
 * getUser({ id: 1, role: 'student' })
 * ```
 */
export function getUser(user: unknown): AppUser | null {
  if (!user || typeof user !== 'object') return null
  const u = user as Record<string, unknown>
  if (u.id === undefined || u.id === null) return null
  return {
    id: u.id as number | string,
    role: (u.role as string | undefined) ?? undefined,
    active: typeof u.active === 'boolean' ? u.active : undefined,
  }
}

/**
 * @summary
 * Returns the validated role of an authenticated user.
 *
 * @param user - Raw user from Payload or session.
 * @returns The role, or undefined when invalid.
 *
 * @example
 * ```ts
 * getRole({ id: 1, role: 'teacher' }) // 'teacher'
 * ```
 */
export function getRole(user: unknown) {
  return toRole(getUser(user)?.role) ?? undefined
}

export function isAdminUser(user: unknown): boolean {
  return getRole(user) === 'administrator'
}

export function isTeacherUser(user: unknown): boolean {
  return getRole(user) === 'teacher'
}

export function isStaffUser(user: unknown): boolean {
  const role = getRole(user)
  return role === 'administrator' || role === 'teacher'
}

export const isAdmin: Access = ({ req: { user } }) => isAdminUser(user)

export const isStaff: Access = ({ req: { user } }) => isStaffUser(user)

export const isAuthenticated: Access = ({ req: { user } }) => Boolean(getUser(user))

export function adminOrTeacherOwned(teacherField: string): Access {
  return ({ req: { user } }) => {
    const u = getUser(user)
    if (!u) return false
    if (u.role === 'administrator') return true
    if (u.role === 'teacher') return { [teacherField]: { equals: u.id } } as Where
    return false
  }
}
