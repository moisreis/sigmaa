import Link from 'next/link'
import { cva } from 'class-variance-authority'
import s from './stat-card.module.scss'
import { isPlainStatCard, type StatCardProps } from './props'

export type { StatCardAction, StatCardProps, StatCardTone } from './props'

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

/**
 * @summary
 * Renders a metric card with label, value, hint, icon and optional chart.
 *
 * @param props - Props of the component.
 * @param props.label - Metric label.
 * @param props.value - Metric value.
 * @param props.hint - Optional supporting text.
 * @param props.icon - Optional leading icon.
 * @param props.chart - Optional chart node.
 * @param props.action - Optional action link rendered as a button.
 * @param props.tone - Visual tone variant.
 *
 * @returns The rendered stat card element.
 *
 * @example
 * ```tsx
 * <StatCard label="Média" value="8,5" />
 * ```
 */
export default function StatCard({
  label,
  value,
  hint,
  icon,
  chart,
  action,
  tone,
  className,
}: StatCardProps) {
  const actionNode = action ? (
    action.external ? (
      <a href={action.href} target="_blank" rel="noreferrer" className={s.stat__action}>
        {action.label}
      </a>
    ) : (
      <Link href={action.href} className={s.stat__action}>
        {action.label}
      </Link>
    )
  ) : null

  return (
    <article className={variants({ tone, plain: isPlainStatCard(chart), className })} style={{ minWidth: 0 }}>
      <header className={s.stat__header}>
        <span className={s.stat__label}>{label}</span>
        {icon && <div className={s.stat__icon}>{icon}</div>}
      </header>
      <strong className={s.stat__value}>{value}</strong>
      {hint && <span className={s.stat__hint}>{hint}</span>}
      {chart && <div className={s.stat__chart}>{chart}</div>}
      {actionNode && <div className={s.stat__footer}>{actionNode}</div>}
    </article>
  )
}
