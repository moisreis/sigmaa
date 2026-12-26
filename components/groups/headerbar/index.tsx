import { Bell, MenuSquareIcon } from '@hugeicons/core-free-icons'
import UserMenu from '@@/components/groups/user-menu'
import Button from '@@/components/modules/button'
import Heading from '@@/components/modules/heading'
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
        <Button
          size="icon_compact"
          variant="ghost"
          aria-label="Abrir menu"
          icon={<Button.Icon icon={MenuSquareIcon} />}
        />
        <Heading as="h1" size="body" font="display" weight="light" label="SIGMAA" />
      </div>
      <div className={s.headerbar__actions}>
        <Button
          size="icon_compact"
          variant="ghost"
          aria-label="Notificações"
          icon={<Button.Icon icon={Bell} />}
        />
        <UserMenu
          name={user?.name ?? 'Usuário'}
          avatarUrl={user?.avatarUrl ?? null}
          profileHref={getProfileHref(user)}
        />
      </div>
    </header>
  )
}
