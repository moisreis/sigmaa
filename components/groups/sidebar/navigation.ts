import type { IconSvgElement } from '@hugeicons/react'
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

// Single navigation entry inside a sidebar group.
export type SidebarItem = {
  label: string
  icon: IconSvgElement
  href?: string
  exact?: boolean
}

// Named section of sidebar navigation items.
export type SidebarGroup = {
  title: string
  items: SidebarItem[]
}

/**
 * @summary
 * Defines sidebar navigation groups for student and guardian
 * roles.
 *
 * @remarks
 * Items without an `href` render as non-navigation entries.
 *
 * @author Moisés Reis
 * @date 2026-12-23
 */

export const navigation: Record<'student' | 'guardian', SidebarGroup[]> = {
  guardian: [
    {
      title: 'Visão Geral',
      items: [
        {
          label: 'Início',
          icon: Home01Icon,
          href: '/main/guardian',
          exact: true,
        },
        {
          label: 'Avisos',
          icon: SchoolBell01FreeIcons,
          href: '/main/guardian/announcements',
        },
        {
          label: 'Mensagens',
          icon: SchoolReportCardFreeIcons,
          href: '/main/guardian/messages',
        },
        {
          label: 'Notificações',
          icon: CalendarCheck,
          href: '/main/guardian/notifications',
        },
        {
          label: 'Documentos',
          icon: BookEditIcon,
          href: '/main/guardian/documents',
        },
      ],
    },
  ],
  student: [
    {
      title: 'Visão Geral',
      items: [
        {
          label: 'Meu Painel',
          icon: Home01Icon,
          href: '/main/student',
          exact: true,
        },
        {
          label: 'Disciplinas',
          icon: LibraryBigIcon,
          href: '/main/student/subjects',
        },
        { label: 'Frequência', icon: CalendarCheck },
        { label: 'Eventos', icon: Calendar },
      ],
    },
    {
      title: 'Aprendizagem',
      items: [
        { label: 'Avaliações', icon: BookEditIcon },
        { label: 'Trabalhos', icon: StudyLampIcon },
        { label: 'Desempenho', icon: BrainIcon },
      ],
    },
    {
      title: 'Comunicação',
      items: [
        {
          label: 'Avisos',
          icon: SchoolBell01FreeIcons,
          href: '/main/student/announcements',
        },
      ],
    },
    {
      title: 'Secretaria',
      items: [
        {
          label: 'Documentos',
          icon: SchoolReportCardFreeIcons,
          href: '/main/student/documents',
        },
      ],
    },
  ],
}
