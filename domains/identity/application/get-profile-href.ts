import type { User } from '../domain/user-domain'

/**
 * @summary
 * Resolves the landing route for an authenticated user profile.
 *
 * @param user - Domain user, or null when unauthenticated.
 * @returns The profile URL.
 *
 * @example
 * ```ts
 * getProfileHref({ id: '1', name: 'Ana', role: 'student', avatarUrl: null })
 * // '/main/student/1'
 * ```
 */
export function getProfileHref(user: User | null) {
  if (!user) return '/sign-in'
  if (user.role === 'student') return `/main/student/${user.id}`
  if (user.role === 'guardian') return '/main/guardian'
  return '/admin'
}
