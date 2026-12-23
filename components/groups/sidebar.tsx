import type { ComponentProps, ReactNode } from 'react'
import Link from 'next/link'
import {
  BookEditIcon,
  BrainIcon,
  Calendar,
  CalendarCheck,
  Home01Icon,
  LibraryBigIcon,
  SchoolBell01FreeIcons,
  SchoolReportCardFreeIcons,
  StudyLampIcon,
} from '@hugeicons/core-free-icons'
import Button from '../modules/button'
import s from './sidebar.module.scss'
import { getCurrentUser } from '@/lib/auth'

function SidebarRoot({ children }: { children: ReactNode }) {
  return <aside className={s.sidebar}>{children}</aside>
}

function SidebarGroup({ children }: { children: ReactNode }) {
  return <div className={s.sidebar__group}>{children}</div>
}

function SidebarGroupTitle({ children }: { children: ReactNode }) {
  return <span className={s.sidebar__group_title}>{children}</span>
}

function SidebarGroupButtons({ children }: { children: ReactNode }) {
  return <div className={s.sidebar__group_buttons}>{children}</div>
}

function SidebarButton({
  size = 'compact',
  variant = 'ghost',
  ...props
}: ComponentProps<typeof Button>) {
  return <Button size={size} variant={variant} {...props} />
}

const Sidebar = Object.assign(SidebarRoot, {
  Group: SidebarGroup,
  GroupTitle: SidebarGroupTitle,
  GroupButtons: SidebarGroupButtons,
  Button: SidebarButton,
})

export default async function AppSidebar() {
  const user = await getCurrentUser()
  const isGuardian = user?.role === 'guardian'

  if (isGuardian) {
    return (
      <Sidebar>
        <Sidebar.Group>
          <Sidebar.GroupTitle>Visão Geral</Sidebar.GroupTitle>
          <Sidebar.GroupButtons>
            <Link href="/main/guardian" style={{ textDecoration: 'none' }}>
              <Sidebar.Button variant="accent" label="Início" icon={<Button.Icon icon={Home01Icon} />} />
            </Link>
            <Link href="/main/guardian/announcements" style={{ textDecoration: 'none' }}>
              <Sidebar.Button label="Avisos" icon={<Button.Icon icon={SchoolBell01FreeIcons} />} />
            </Link>
            <Link href="/main/guardian/messages" style={{ textDecoration: 'none' }}>
              <Sidebar.Button label="Mensagens" icon={<Button.Icon icon={SchoolReportCardFreeIcons} />} />
            </Link>
            <Link href="/main/guardian/notifications" style={{ textDecoration: 'none' }}>
              <Sidebar.Button label="Notificações" icon={<Button.Icon icon={CalendarCheck} />} />
            </Link>
            <Link href="/main/guardian/documents" style={{ textDecoration: 'none' }}>
              <Sidebar.Button label="Documentos" icon={<Button.Icon icon={BookEditIcon} />} />
            </Link>
          </Sidebar.GroupButtons>
        </Sidebar.Group>
      </Sidebar>
    )
  }

  return (
    <Sidebar>
      <Sidebar.Group>
        <Sidebar.GroupTitle>Visão Geral</Sidebar.GroupTitle>
        <Sidebar.GroupButtons>
          <Link href="/main/student" style={{ textDecoration: 'none' }}>
            <Sidebar.Button variant="accent" label="Meu Painel" icon={<Button.Icon icon={Home01Icon} />} />
          </Link>
          <Link href="/main/student/subjects" style={{ textDecoration: 'none' }}>
            <Sidebar.Button label="Disciplinas" icon={<Button.Icon icon={LibraryBigIcon} />} />
          </Link>
          <Sidebar.Button label="Frequência" icon={<Button.Icon icon={CalendarCheck} />} />
          <Sidebar.Button label="Eventos" icon={<Button.Icon icon={Calendar} />} />
        </Sidebar.GroupButtons>
      </Sidebar.Group>

      <Sidebar.Group>
        <Sidebar.GroupTitle>Aprendizagem</Sidebar.GroupTitle>
        <Sidebar.GroupButtons>
          <Sidebar.Button label="Avaliações" icon={<Button.Icon icon={BookEditIcon} />} />
          <Sidebar.Button label="Trabalhos" icon={<Button.Icon icon={StudyLampIcon} />} />
          <Sidebar.Button label="Desempenho" icon={<Button.Icon icon={BrainIcon} />} />
        </Sidebar.GroupButtons>
      </Sidebar.Group>

      <Sidebar.Group>
        <Sidebar.GroupTitle>Comunicação</Sidebar.GroupTitle>
        <Sidebar.GroupButtons>
          <Link href="/main/student/announcements" style={{ textDecoration: 'none' }}>
            <Sidebar.Button label="Avisos" icon={<Button.Icon icon={SchoolBell01FreeIcons} />} />
          </Link>
        </Sidebar.GroupButtons>
      </Sidebar.Group>

      <Sidebar.Group>
        <Sidebar.GroupTitle>Secretaria</Sidebar.GroupTitle>
        <Sidebar.GroupButtons>
          <Link href="/main/student/documents" style={{ textDecoration: 'none' }}>
            <Sidebar.Button label="Documentos" icon={<Button.Icon icon={SchoolReportCardFreeIcons} />} />
          </Link>
        </Sidebar.GroupButtons>
      </Sidebar.Group>
    </Sidebar>
  )
}
