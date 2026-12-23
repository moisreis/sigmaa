import type { User } from '@@/domains/identity/domain/user-domain'

export function getProfileHref(user: User | null) {
  if (!user) return '/sign-in'
  if (user.role === 'student') return `/main/student/${user.id}`
  if (user.role === 'guardian') return '/main/guardian'
  return '/admin'
}
