import { cva } from 'class-variance-authority'
import s from './stat-card.module.scss'
import { isPlainStatCard, type StatCardProps } from './props'

export type { StatCardProps, StatCardTone } from './props'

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
  tone,
  className,
}: StatCardProps) {
  return (
    <article className={variants({ tone, plain: isPlainStatCard(chart), className })}>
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
