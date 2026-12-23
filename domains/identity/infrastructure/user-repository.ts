import 'server-only'
import configPromise from '@payload-config'
import { getPayload } from 'payload'
import type { Role, User } from '../domain/user-domain'

function toRole(value: unknown): Role | null {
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

export async function findUserById(id: string): Promise<User | null> {
  const payload = await getPayload({ config: configPromise })
  const doc = await payload.findByID({
    collection: 'users',
    id,
    depth: 1,
    overrideAccess: true,
  })

  if (!doc) return null

  const role = toRole((doc as { role?: unknown }).role)
  if (!role) return null

  const avatar = (doc as { avatar?: unknown }).avatar
  const avatarObj = avatar && typeof avatar === 'object' ? (avatar as { url?: string | null }) : null

  return {
    id: String(doc.id),
    name: (doc as { name?: string | null }).name || 'Usuário',
    role,
    avatarUrl: avatarObj?.url || null,
  }
}
