import {
  Bell,
  Logout01Icon,
  MenuSquareIcon,
  Settings01Icon,
  UserIcon,
} from '@hugeicons/core-free-icons'
import Link from 'next/link'
import Button from '../modules/button'
import s from './headerbar.module.scss'
import Avatar from '../modules/avatar'
import Heading from '../modules/heading'
import DropdownMenu from '../modules/dropdown-menu'
import { getCurrentUser, logoutAction } from '@/lib/auth'
import configPromise from '@payload-config'
import { getPayload } from 'payload'
import type { Media, User } from '@@/payload-types'

export default async function HeaderBar() {
  const sessionUser = await getCurrentUser()
  let user = sessionUser as User | null

  if (user?.id) {
    const payload = await getPayload({ config: configPromise })
    user = (await payload.findByID({
      collection: 'users',
      id: String(user.id),
      depth: 1,
      overrideAccess: true,
    })) as User
  }

  const name = user?.name || 'Usuário'
  const avatar = user?.avatar && typeof user.avatar === 'object' ? (user.avatar as Media) : null
  const avatarUrl = avatar?.url || null
  const profileHref = user?.role === 'student' ? `/main/student/${user.id}` : user?.role === 'guardian' ? '/main/guardian' : '/sign-in'

  return (
    <>
      <header className={s.headerbar}>
        <div className={s.headerbar__brand}>
          <Button
            size="icon_compact"
            variant="ghost"
            icon={<Button.Icon icon={MenuSquareIcon} />}
          ></Button>
          <Heading as="h1" size="body" font="display" weight="light" label="SIGMAA" />
        </div>
        <div className={s.headerbar__actions}>
          <Button size="icon_compact" variant="ghost" icon={<Button.Icon icon={Bell} />}></Button>
          <DropdownMenu>
            <DropdownMenu.Trigger aria-label="Menu do usuário">
              <Avatar name={name} src={avatarUrl} size="compact" />
            </DropdownMenu.Trigger>
            <DropdownMenu.Content>
              <DropdownMenu.Group>
                <Link href={profileHref} style={{ display: 'block', textDecoration: 'none', width: '100%' }}>
                  <DropdownMenu.Button
                    style={{ width: '100%' }}
                    label="Meu Perfil"
                    icon={<Button.Icon icon={UserIcon} />}
                  />
                </Link>
                <DropdownMenu.Button
                  label="Configurações"
                  icon={<Button.Icon icon={Settings01Icon} />}
                />
                <form action={logoutAction} style={{ width: '100%' }}>
                  <DropdownMenu.Button
                    type="submit"
                    variant="danger"
                    style={{ width: '100%' }}
                    label="Sair"
                    icon={<Button.Icon icon={Logout01Icon} />}
                  />
                </form>
              </DropdownMenu.Group>
            </DropdownMenu.Content>
          </DropdownMenu>
        </div>
      </header>
    </>
  )
}
