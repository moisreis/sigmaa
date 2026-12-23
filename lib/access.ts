import type { Access, Where } from 'payload'

export type AppRole = 'administrator' | 'teacher' | 'student' | 'guardian'

export type AppUser = {
  id: number | string
  role?: AppRole | string | null
  active?: boolean | null
}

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

export function getRole(user: unknown): AppRole | undefined {
  const role = getUser(user)?.role
  if (
    role === 'administrator' ||
    role === 'teacher' ||
    role === 'student' ||
    role === 'guardian'
  ) {
    return role
  }
  return undefined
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

export function relId(value: unknown): string | null {
  if (value === null || value === undefined) return null
  if (typeof value === 'string' || typeof value === 'number') return String(value)
  if (typeof value === 'object' && 'id' in (value as Record<string, unknown>)) {
    const id = (value as Record<string, unknown>).id
    if (id === null || id === undefined) return null
    return String(id)
  }
  return null
}
