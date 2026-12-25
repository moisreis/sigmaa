import type { ReactNode } from 'react'

export type StatCardTone = 'default' | 'accent' | 'primary' | 'secondary' | 'danger' | 'warning'

export interface StatCardProps {
  label: string
  value: string
  hint?: string
  icon?: ReactNode
  chart?: ReactNode
  tone?: StatCardTone
  className?: string
}

export function isPlainStatCard(chart?: ReactNode): boolean {
  return !chart
}
