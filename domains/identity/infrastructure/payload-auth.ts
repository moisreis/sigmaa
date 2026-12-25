import 'server-only'
import configPromise from '@payload-config'
import { getPayload } from 'payload'
import { cookies, headers as getHeaders } from 'next/headers'
import type { User as PayloadUser } from '@@/payload-types'

/**
 * @summary
 * Reads the authenticated Payload user from the current request headers.
 *
 * @returns The active user document, or null when unauthenticated or inactive.
 *
 * @example
 * ```ts
 * const user = await getCurrentUser()
 * ```
 */
export async function getCurrentUser(): Promise<PayloadUser | null> {
  const payload = await getPayload({ config: configPromise })
  const headers = await getHeaders()
  const { user } = await payload.auth({ headers })
  const typed = (user as PayloadUser | null) ?? null
  if (typed?.active === false) return null
  return typed
}

/**
 * @summary
 * Returns the user when active, discarding deactivated accounts.
 *
 * @param user - Raw Payload user document.
 * @returns The active document, or null.
 *
 * @example
 * ```ts
 * assertActiveUser(user)
 * ```
 */
export function assertActiveUser(user: PayloadUser | null): PayloadUser | null {
  if (!user) return null
  if (user.active === false) return null
  return user
}

/**
 * @summary
 * Looks up a user account by its registration number.
 *
 * @param registrationNumber - Uppercased registration number.
 * @returns The matching account, or null.
 *
 * @example
 * ```ts
 * const account = await findAccountByRegistrationNumber('STD20260001')
 * ```
 */
export async function findAccountByRegistrationNumber(
  registrationNumber: string,
): Promise<PayloadUser | null> {
  const payload = await getPayload({ config: configPromise })
  const found = await payload.find({
    collection: 'users',
    where: { registrationNumber: { equals: registrationNumber } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  })

  return (found.docs[0] as PayloadUser | undefined) ?? null
}

/**
 * @summary
 * Authenticates a user through Payload's email/password login.
 *
 * @param args - Account email and plain-text password.
 * @returns The issued session token and expiration, or null on failure.
 *
 * @example
 * ```ts
 * const session = await authenticateByEmail({ email, password })
 * ```
 */
export async function authenticateByEmail(args: {
  email: string
  password: string
}): Promise<{ token: string; exp?: number } | null> {
  const payload = await getPayload({ config: configPromise })
  const result = await payload.login({
    collection: 'users',
    data: { email: args.email, password: args.password },
    depth: 0,
  })

  return result.token ? { token: result.token, exp: result.exp } : null
}

async function getCookieName(): Promise<string> {
  const payload = await getPayload({ config: configPromise })
  return `${payload.config.cookiePrefix || 'payload'}-token`
}

/**
 * @summary
 * Persists the Payload authentication token in an HTTP-only cookie.
 *
 * @param token - Session token issued by Payload.
 * @param exp - Optional token expiration in seconds.
 *
 * @example
 * ```ts
 * await setSessionCookie(session.token, session.exp)
 * ```
 */
export async function setSessionCookie(token: string, exp?: number): Promise<void> {
  const cookieStore = await cookies()
  cookieStore.set({
    name: await getCookieName(),
    value: token,
    httpOnly: true,
    path: '/',
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    // Payload token expiry is configured on collection auth; 7 days is a safe default.
    maxAge:
      typeof exp === 'number'
        ? Math.max(0, Math.floor((exp * 1000 - Date.now()) / 1000))
        : 60 * 60 * 24 * 7,
  })
}

/**
 * @summary
 * Clears the Payload authentication cookie.
 *
 * @example
 * ```ts
 * await clearSessionCookie()
 * ```
 */
export async function clearSessionCookie(): Promise<void> {
  const cookieStore = await cookies()
  cookieStore.delete(await getCookieName())
}

/**
 * @summary
 * Creates a media document for a user's avatar image.
 *
 * @param args - Image buffer, filename, MIME type and alt text.
 * @returns The created media identifier.
 *
 * @example
 * ```ts
 * const avatarId = await createAvatarMedia({ ... })
 * ```
 */
export async function createAvatarMedia(args: {
  buffer: Buffer
  name: string
  mimetype: string
  size: number
  alt: string
}): Promise<string> {
  const payload = await getPayload({ config: configPromise })
  const media = await payload.create({
    collection: 'media',
    data: { alt: args.alt },
    file: {
      data: args.buffer,
      name: args.name,
      mimetype: args.mimetype,
      size: args.size,
    },
    overrideAccess: true,
  })
  return String(media.id)
}

/**
 * @summary
 * Updates a user's profile fields directly in Payload.
 *
 * @param args - User ID and profile values to persist.
 *
 * @example
 * ```ts
 * await updateUserProfile({ id: '1', phone, email, avatarId })
 * ```
 */
export async function updateUserProfile(args: {
  id: string
  phone?: string | null
  email?: string
  avatarId?: string
}): Promise<void> {
  const payload = await getPayload({ config: configPromise })
  await payload.update({
    collection: 'users',
    id: args.id,
    data: {
      phone: args.phone || null,
      email: args.email,
      ...(args.avatarId ? { avatar: args.avatarId } : {}),
    },
    overrideAccess: true,
  })
}
