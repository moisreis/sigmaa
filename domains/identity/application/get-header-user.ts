import { getCurrentUser } from '@/lib/auth'
import { findUserById } from '../infrastructure/user-repository'

export async function getHeaderUser() {
  const session = await getCurrentUser()
  return session?.id ? findUserById(String(session.id)) : null
}
