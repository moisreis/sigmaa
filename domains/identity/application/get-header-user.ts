import { getCurrentUser } from '@/lib/auth'
import { findUserById } from '../infrastructure/user-repository'

/**
 * @summary
 * Loads the active user record for header rendering.
 *
 * @returns The user record, or null when unauthenticated.
 *
 * @example
 * ```tsx
 * const USER = await getHeaderUser();
 * ```
 */
export async function getHeaderUser() {
	// Current session used to resolve the user identifier.
	const session = await getCurrentUser()

	return session?.id ? findUserById(String(session.id)) : null
}
