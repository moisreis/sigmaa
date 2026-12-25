import { Children, type ReactNode } from 'react'
import s from './list-card.module.scss'

export type ListCardTone = 'default' | 'accent' | 'primary' | 'secondary' | 'danger' | 'warning'

export interface ListCardAction {
  label: string
  href: string
}

export interface ListCardProps {
  title: string
  icon?: ReactNode
  action?: ListCardAction
  emptyLabel?: string
  tone?: ListCardTone
  className?: string
  children?: ReactNode
}

export interface ListCardItemProps {
  title: string
  description?: string
  leading?: ReactNode
  trailing?: ReactNode
  href?: string
}

export interface ListCardDateProps {
  day: string
  month: string
}

export interface ListCardBadgeProps {
  highlight?: boolean
  children: ReactNode
}

export const DEFAULT_EMPTY_LABEL = 'Nada por aqui ainda.'

export function isListEmpty(children?: ReactNode): boolean {
  return Children.count(children) === 0
}

export function badgeClassName(highlight: boolean): string {
  return [s.list__badge, highlight ? s.list__badge_highlight : ''].join(' ').trim()
}
