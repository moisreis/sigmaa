import { Children, type ReactNode } from 'react'
import Link from 'next/link'
import { cva } from 'class-variance-authority'
import s from './list-card.module.scss'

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

interface ListCardProps {
  title: string
  icon?: ReactNode
  action?: { label: string; href: string }
  emptyLabel?: string
  tone?: 'default' | 'accent' | 'primary' | 'secondary' | 'danger' | 'warning'
  className?: string
  children?: ReactNode
}

function ListCardRoot({
  title,
  icon,
  action,
  emptyLabel = 'Nada por aqui ainda.',
  tone,
  className,
  children,
}: ListCardProps) {
  const isEmpty = Children.count(children) === 0

  return (
    <section className={variants({ tone, className })}>
      <header className={s.list__header}>
        <div className={s.list__heading}>
          <h2 className={s.list__title}>{title}</h2>
        </div>
        {action && (
          <Link href={action.href} className={s.list__action}>
            {action.label}
          </Link>
        )}
      </header>

      {isEmpty ? (
        <p className={s.list__empty}>{emptyLabel}</p>
      ) : (
        <ul className={s.list__items}>{children}</ul>
      )}
    </section>
  )
}

interface ListCardItemProps {
  title: string
  description?: string
  leading?: ReactNode
  trailing?: ReactNode
  href?: string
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

function ListCardDate({ day, month }: { day: string; month: string }) {
  return (
    <div className={s.list__date}>
      <strong className={s.list__date_day}>{day}</strong>
      <span className={s.list__date_month}>{month}</span>
    </div>
  )
}

function ListCardBadge({
  highlight = false,
  children,
}: {
  highlight?: boolean
  children: ReactNode
}) {
  return (
    <span className={[s.list__badge, highlight ? s.list__badge_highlight : ''].join(' ').trim()}>
      {children}
    </span>
  )
}

const ListCard = Object.assign(ListCardRoot, {
  Item: ListCardItem,
  Date: ListCardDate,
  Badge: ListCardBadge,
})

export default ListCard
