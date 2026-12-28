import Logo from '@/components/graphics/Logo'
import UserMenu from '@@/components/groups/user-menu'
import { getHeaderUser } from '@@/domains/identity/application/get-header-user-use-case'
import { getProfileHref } from '@@/domains/identity/domain/profile-href-domain'
import s from './headerbar.module.scss'

/**
 * @summary
 * Renders the header with brand and user actions.
 *
 * @returns The rendered header element.
 *
 * @example
 * ```tsx
 * export default async function Layout() {
 *   return <HeaderBar/>
 * }
 * ```
 */
export default async function HeaderBar() {
  // Active user record for menu and profile links.
  const user = await getHeaderUser()

  return (
    <header className={s.headerbar}>
      <div className={s.headerbar__brand}>
        <div className={s.headerbar__logo}>
          <Logo />
        </div>
      </div>
      <div className={s.headerbar__actions}>
        <UserMenu
          name={user?.name ?? 'Usuário'}
          avatarUrl={user?.avatarUrl ?? null}
          profileHref={getProfileHref(user)}
        />
      </div>
    </header>
  )
}
