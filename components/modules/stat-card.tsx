import type { ReactNode } from 'react'
import { cva } from 'class-variance-authority'
import s from './stat-card.module.scss'

const variants = cva(s.stat, {
  variants: {
    tone: {
      default: '',
      accent: s.stat__accent,
      primary: s.stat__primary,
      secondary: s.stat__secondary,
      danger: s.stat__danger,
      warning: s.stat__warning,
    },
    plain: {
      true: s.stat__plain,
      false: '',
    },
  },
  defaultVariants: {
    tone: 'default',
    plain: false,
  },
})

interface StatCardProps {
  label: string
  value: string
  hint?: string
  icon?: ReactNode
  chart?: ReactNode
  tone?: 'default' | 'accent' | 'primary' | 'secondary' | 'danger' | 'warning'
  className?: string
}

export default function StatCard({
  label,
  value,
  hint,
  icon,
  chart,
  tone,
  className,
}: StatCardProps) {
  return (
    <article className={variants({ tone, plain: !chart, className })}>
      <header className={s.stat__header}>
        <span className={s.stat__label}>{label}</span>
        {icon && <div className={s.stat__icon}>{icon}</div>}
      </header>
      <strong className={s.stat__value}>{value}</strong>
      {hint && <span className={s.stat__hint}>{hint}</span>}
      {chart && <div className={s.stat__chart}>{chart}</div>}
    </article>
  )
}
