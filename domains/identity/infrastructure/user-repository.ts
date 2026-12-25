import 'server-only'
import configPromise from '@payload-config'
import { getPayload } from 'payload'
import type { Role, User } from '../domain/user-domain'

/**
 * @summary
 * Narrows an unknown value to a valid **Role** union member.
 *
 * @param value - Raw role value read from the database record.
 * @returns The validated role, or null if invalid.
 *
 * @example
 * ```ts
 * const ROLE = toRole('student');
 * // returns 'student'
 * ```
 */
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

/**
 * @summary
 * Fetches a user record by ID from **Payload** and maps it to
 * a domain **User**.
 *
 * @param id - Unique user identifier in the users collection.
 * @returns The mapped user, or null when missing or invalid.
 *
 * @example
 * ```ts
 * const USER = await findUserById('42');
 * ```
 */
export async function findUserById(id: string): Promise<User | null> {
  // Initialized Payload client instance.
  const payload = await getPayload({ config: configPromise })

  // Raw user document retrieved bypassing access checks.
  const doc = await payload.findByID({
    collection: 'users',
    id,
    depth: 1,
    overrideAccess: true,
  })

  if (!doc) return null

  // Validated domain role extracted from the document.
  const role = toRole((doc as { role?: unknown }).role)
  if (!role) return null

  // Raw avatar relation field from the user document.
  const avatar = (doc as { avatar?: unknown }).avatar

  // Narrowed avatar object containing an optional URL.
  const avatarObj =
    avatar && typeof avatar === 'object' ? (avatar as { url?: string | null }) : null

  return {
    id: String(doc.id),
    name: (doc as { name?: string | null }).name || 'Usuário',
    role,
    avatarUrl: avatarObj?.url || null,
  }
}
