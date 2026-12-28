'use client'

import { Logout01Icon, Settings01Icon, UserIcon } from '@hugeicons/core-free-icons'
import Link from 'next/link'
import Avatar from '@@/components/modules/avatar'
import Button from '@@/components/modules/button'
import DropdownMenu from '@@/components/modules/dropdown-menu'
import { logoutAction } from '@@/domains/identity/application/auth-action'

// Properties required to render the user menu trigger and links.
type UserMenuProps = {
  name: string
  avatarUrl: string | null
  profileHref: string
}

/**
 * @summary
 * Renders a dropdown menu with account actions.
 *
 * @param props - Props of the component.
 * @param props.name - Display name shown on the avatar.
 * @param props.avatarUrl - Avatar image URL, or null.
 * @param props.profileHref - Destination URL for the profile.
 *
 * @returns The rendered dropdown menu element.
 *
 * @example
 * ```tsx
 * <UserMenu avatarUrl="{null}" name="Ana Silva" profileHref="/perfil"/>
 * ```
 */
export default function UserMenu(props: UserMenuProps) {
  return (
    <DropdownMenu>
      <DropdownMenu.Trigger aria-label="Menu do usuário">
        <Avatar name={props.name} src={props.avatarUrl} size="compact" />
      </DropdownMenu.Trigger>
      <DropdownMenu.Content>
        <DropdownMenu.Group>
          <Link
            href={props.profileHref}
            style={{
              display: 'block',
              textDecoration: 'none',
              width: '100%',
            }}
          >
            <DropdownMenu.Button
              style={{ width: '100%' }}
              label="Meu Perfil"
              icon={<Button.Icon icon={UserIcon} />}
            />
          </Link>
          <DropdownMenu.Button
            label="Configurações"
            icon={<Button.Icon icon={Settings01Icon} />}
            disabled
          />
          <DropdownMenu.Button
            variant="danger"
            style={{ width: '100%' }}
            label="Sair"
            icon={<Button.Icon icon={Logout01Icon} />}
            onSelect={() => {
              void logoutAction()
            }}
          />
        </DropdownMenu.Group>
      </DropdownMenu.Content>
    </DropdownMenu>
  )
}
