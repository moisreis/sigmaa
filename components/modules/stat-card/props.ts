import type { ReactNode } from 'react'

export type StatCardTone = 'default' | 'accent' | 'primary' | 'secondary' | 'danger' | 'warning'

export interface StatCardAction {
  label: string
  href: string
  external?: boolean
}

export interface StatCardProps {
  label: string
  value: string
  hint?: string
  icon?: ReactNode
  chart?: ReactNode
  action?: StatCardAction
  tone?: StatCardTone
  className?: string
}

export function isPlainStatCard(chart?: ReactNode): boolean {
  return !chart
}
