// Access role recognized across identity and UI layers.
export type Role = 'administrator' | 'teacher' | 'student' | 'guardian'

// Authenticated user profile exposed to application code.
export type User = {
  id: string
  name: string
  role: Role
  avatarUrl: string | null
}

/**
 * @summary
 * Narrows an unknown value to a valid **Role** union member.
 *
 * @param value - Raw role value read from a database record or session.
 * @returns The validated role, or null if invalid.
 *
 * @example
 * ```ts
 * toRole('student') // 'student'
 * ```
 */
export function toRole(value: unknown): Role | null {
  if (
    value === 'administrator' ||
    value === 'teacher' ||
    value === 'student' ||
    value === 'guardian'
  ) {
    return value
  }

  return null
}
