import Link from 'next/link'
import { cva } from 'class-variance-authority'
import s from './list-card.module.scss'
import {
  DEFAULT_EMPTY_LABEL,
  badgeClassName,
  isListEmpty,
  type ListCardBadgeProps,
  type ListCardDateProps,
  type ListCardItemProps,
  type ListCardProps,
} from './props'

export type {
  ListCardAction,
  ListCardBadgeProps,
  ListCardDateProps,
  ListCardItemProps,
  ListCardProps,
  ListCardTone,
} from './props'

const variants = cva(s.list, {
  variants: {
    tone: {
      default: '',
      accent: s.list__accent,
      primary: s.list__primary,
      secondary: s.list__secondary,
      danger: s.list__danger,
      warning: s.list__warning,
    },
  },
  defaultVariants: {
    tone: 'default',
  },
})

function ListCardRoot({
  title,
  icon,
  action,
  emptyLabel = DEFAULT_EMPTY_LABEL,
  tone,
  className,
  children,
}: ListCardProps) {
  return (
    <section className={variants({ tone, className })}>
      <header className={s.list__header}>
        <div className={s.list__heading}>
          {icon && <div className={s.list__icon}>{icon}</div>}
          <h2 className={s.list__title}>{title}</h2>
        </div>
        {action && (
          <Link href={action.href} className={s.list__action}>
            {action.label}
          </Link>
        )}
      </header>

      {isListEmpty(children) ? (
        <p className={s.list__empty}>{emptyLabel}</p>
      ) : (
        <ul className={s.list__items}>{children}</ul>
      )}
    </section>
  )
}

function ListCardItem({ title, description, leading, trailing, href }: ListCardItemProps) {
  const content = (
    <>
      {leading && <div className={s.list__leading}>{leading}</div>}
      <div className={s.list__text}>
        <span className={s.list__item_title}>{title}</span>
        {description && <span className={s.list__item_description}>{description}</span>}
      </div>
      {trailing && <div className={s.list__trailing}>{trailing}</div>}
    </>
  )

  return (
    <li className={s.list__item}>
      {href ? (
        <Link href={href} className={s.list__row}>
          {content}
        </Link>
      ) : (
        <div className={s.list__row}>{content}</div>
      )}
    </li>
  )
}

function ListCardDate({ day, month }: ListCardDateProps) {
  return (
    <div className={s.list__date}>
      <strong className={s.list__date_day}>{day}</strong>
      <span className={s.list__date_month}>{month}</span>
    </div>
  )
}

function ListCardBadge({ highlight = false, children }: ListCardBadgeProps) {
  return <span className={badgeClassName(highlight)}>{children}</span>
}

const ListCard = Object.assign(ListCardRoot, {
  Item: ListCardItem,
  Date: ListCardDate,
  Badge: ListCardBadge,
})

/**
 * @summary
 * Renders a titled card listing items with optional action and empty state.
 *
 * @returns The rendered list card with attached slots.
 *
 * @example
 * ```tsx
 * <ListCard title="Avisos">
 *   <ListCard.Item title="Reunião" href="/avisos/1" />
 * </ListCard>
 * ```
 */
export default ListCard
