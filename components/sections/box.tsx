'use client'

import type { ComponentPropsWithoutRef, ElementType, ReactNode } from 'react'
import { useState } from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { ArrowDown01Icon } from '@hugeicons/core-free-icons'
import { HugeiconsIcon } from '@hugeicons/react'
import Heading from '../modules/heading'
import s from './box.module.scss'

const gap = {
  1: s.box__gap_1,
  2: s.box__gap_2,
  3: s.box__gap_3,
  4: s.box__gap_4,
  6: s.box__gap_6,
  8: s.box__gap_8,
  10: s.box__gap_10,
  12: s.box__gap_12,
  16: s.box__gap_16,
  20: s.box__gap_20,
  24: s.box__gap_24,
  40: s.box__gap_40,
}

const padding = {
  1: s.box__padding_1,
  2: s.box__padding_2,
  3: s.box__padding_3,
  4: s.box__padding_4,
  6: s.box__padding_6,
  8: s.box__padding_8,
  10: s.box__padding_10,
  12: s.box__padding_12,
  16: s.box__padding_16,
  20: s.box__padding_20,
  24: s.box__padding_24,
  40: s.box__padding_40,
}

const variants = cva(s.box, {
  variants: {
    surface: {
      transparent: s.box__surface_transparent,
      base: s.box__surface_base,
      surface: s.box__surface_surface,
      primary: s.box__surface_primary,
      primary_subtle: s.box__surface_primary_subtle,
      secondary: s.box__surface_secondary,
      secondary_subtle: s.box__surface_secondary_subtle,
      success: s.box__surface_success,
      alert: s.box__surface_alert,
      danger: s.box__surface_danger,
      inverse: s.box__surface_inverse,
    },
    border: {
      1: s.box__border_1,
      2: s.box__border_2,
      4: s.box__border_4,
    },
    borderTone: {
      strong: s.box__tone_strong,
      muted: s.box__tone_muted,
      primary: s.box__tone_primary,
      secondary: s.box__tone_secondary,
      success: s.box__tone_success,
      alert: s.box__tone_alert,
      danger: s.box__tone_danger,
    },
    borderSide: {
      all: s.box__side_all,
      x: s.box__side_x,
      y: s.box__side_y,
      top: s.box__side_top,
      right: s.box__side_right,
      bottom: s.box__side_bottom,
      left: s.box__side_left,
    },
    radius: {
      none: null,
      default: s.box__radius_default,
      squircle: s.box__radius_squircle,
    },
    padding,
    fill: { true: s.box__fill, false: null },
  },
  defaultVariants: {
    surface: 'surface',
    borderTone: 'strong',
    borderSide: 'all',
    radius: 'none',
  },
})

const layout = cva('', {
  variants: {
    flex: { true: s.box__flex, false: null },
    direction: { row: null, col: s.box__col },
    justify: {
      start: s.box__justify_start,
      center: s.box__justify_center,
      end: s.box__justify_end,
      between: s.box__justify_between,
      around: s.box__justify_around,
      evenly: s.box__justify_evenly,
    },
    align: {
      start: s.box__align_start,
      center: s.box__align_center,
      end: s.box__align_end,
      stretch: s.box__align_stretch,
      baseline: s.box__align_baseline,
    },
    wrap: { true: s.box__wrap, false: null },
    gap,
  },
})

const paddingClass = cva('', { variants: { padding } })

type BoxOptions = VariantProps<typeof variants> &
  Omit<VariantProps<typeof layout>, 'flex'> & {
    flex?: boolean
    title?: string
    collapsible?: boolean
    defaultCollapsed?: boolean
    className?: string
    children?: ReactNode
  }

type BoxProps<T extends ElementType> = { as?: T } & BoxOptions &
  Omit<ComponentPropsWithoutRef<T>, 'as' | keyof BoxOptions>

export default function Box<T extends ElementType = 'div'>({
  as,
  surface,
  border,
  borderTone,
  borderSide,
  radius,
  padding,
  flex,
  direction,
  justify,
  align,
  wrap,
  gap,
  fill,
  title,
  collapsible = false,
  defaultCollapsed = false,
  className,
  children,
  ...rest
}: BoxProps<T>) {
  const Tag: ElementType = as ?? 'div'
  const [collapsed, setCollapsed] = useState(defaultCollapsed)
  const isFlex = flex ?? Boolean(direction || justify || align || wrap || gap)
  const layoutClass = layout({ flex: isFlex, direction, justify, align, wrap, gap })
  const isCollapsible = Boolean(title && collapsible)
  const contentPadding = paddingClass({ padding })

  return (
    <Tag
      className={variants({
        surface,
        border,
        borderTone,
        borderSide,
        radius,
        padding: title ? undefined : padding,
        fill,
        className: [title ? s.box__has_header : layoutClass, className],
      })}
      {...rest}
    >
      {title ? (
        <>
          <div className={s.box__header}>
            <Heading as="h3" size="h5" label={title} className={s.box__title} />
            {isCollapsible && (
              <button
                type="button"
                className={s.box__toggle}
                aria-label={collapsed ? 'Expandir seção' : 'Recolher seção'}
                aria-expanded={!collapsed}
                onClick={() => setCollapsed((v) => !v)}
              >
                <HugeiconsIcon
                  icon={ArrowDown01Icon}
                  size={18}
                  color="currentColor"
                  strokeWidth={2}
                  className={[s.box__chevron, !collapsed ? s.box__chevron_open : '']
                    .filter(Boolean)
                    .join(' ')}
                />
              </button>
            )}
          </div>
          {isCollapsible ? (
            <div
              className={[s.box__collapse, !collapsed ? s.box__collapse_open : '']
                .filter(Boolean)
                .join(' ')}
              aria-hidden={collapsed}
            >
              <div className={s.box__collapse_inner}>
                <div className={[s.box__content, layoutClass, contentPadding].filter(Boolean).join(' ')}>
                  {children}
                </div>
              </div>
            </div>
          ) : (
            <div className={[s.box__content, layoutClass, contentPadding].filter(Boolean).join(' ')}>
              {children}
            </div>
          )}
        </>
      ) : (
        children
      )}
    </Tag>
  )
}
