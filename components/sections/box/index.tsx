'use client'

import type { ElementType } from 'react'
import { cva } from 'class-variance-authority'
import { ArrowDown01Icon } from '@hugeicons/core-free-icons'
import { HugeiconsIcon } from '@hugeicons/react'
import Heading from '../../modules/heading'
import s from './box.module.scss'
import {
  GAP_CLASSES,
  PADDING_CLASSES,
  chevronClassName,
  collapseClassName,
  isCollapsibleBox,
  isFlexLayout,
  joinClasses,
  toggleLabel,
  useBoxState,
  type BoxProps,
} from './props'

export type {
  BoxAlign,
  BoxBorder,
  BoxBorderSide,
  BoxBorderTone,
  BoxDirection,
  BoxJustify,
  BoxOptions,
  BoxProps,
  BoxRadius,
  BoxSpacing,
  BoxSurface,
} from './props'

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
      strong: s.box__strong,
      muted: s.box__muted,
      primary: s.box__primary,
      secondary: s.box__secondary,
      success: s.box__success,
      alert: s.box__alert,
      danger: s.box__danger,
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
    padding: PADDING_CLASSES,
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
    gap: GAP_CLASSES,
  },
})

const paddingClass = cva('', { variants: { padding: PADDING_CLASSES } })

/**
 * @summary
 * Renders a surface box with optional header, flex layout and collapse.
 *
 * @param props - Props of the component.
 * @param props.as - HTML element to render (defaults to `div`).
 * @param props.surface - Background/foreground surface variant.
 * @param props.title - Optional header title.
 * @param props.collapsible - Enables collapse toggle when a title is set.
 * @param props.defaultCollapsed - Initial collapsed state.
 *
 * @returns The rendered box element.
 *
 * @example
 * ```tsx
 * <Box title="Resumo" collapsible>...</Box>
 * ```
 */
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
  const state = useBoxState(defaultCollapsed)
  const isFlex = isFlexLayout({ flex, direction, justify, align, wrap, gap })
  const layoutClass = layout({ flex: isFlex, direction, justify, align, wrap, gap })
  const isCollapsible = isCollapsibleBox({ title, collapsible })
  const contentPadding = paddingClass({ padding })
  const contentClassName = joinClasses(s.box__content, layoutClass, contentPadding)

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
                aria-label={toggleLabel(state.collapsed)}
                aria-expanded={!state.collapsed}
                onClick={state.toggleCollapsed}
              >
                <HugeiconsIcon
                  icon={ArrowDown01Icon}
                  size={18}
                  color="currentColor"
                  strokeWidth={2}
                  className={chevronClassName(state.collapsed)}
                />
              </button>
            )}
          </div>
          {isCollapsible ? (
            <div
              className={collapseClassName(state.collapsed)}
              aria-hidden={state.collapsed}
            >
              <div className={s.box__collapse_inner}>
                <div className={contentClassName}>{children}</div>
              </div>
            </div>
          ) : (
            <div className={contentClassName}>{children}</div>
          )}
        </>
      ) : (
        children
      )}
    </Tag>
  )
}
