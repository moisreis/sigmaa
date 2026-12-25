import { getCurrentUser } from '@@/domains/identity/application/auth-actions'
import SidebarNav from './sidebar-nav'

/**
 * @summary
 * Loads the current user and renders the sidebar.
 *
 * @returns The rendered sidebar element, or null.
 *
 * @example
 * ```tsx
 * export default async function Layout() {
 *   return <AppSidebar/>
 * }
 * ```
 */
export default async function AppSidebar() {
  // Active user record used to check sidebar access.
  const user = await getCurrentUser()
  if (user?.role !== 'student' && user?.role !== 'guardian') {
    return null
  }

  return <SidebarNav role={user.role} />
}
