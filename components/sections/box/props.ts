import { useState, type ComponentPropsWithoutRef, type ElementType, type ReactNode } from 'react'
import s from './box.module.scss'

export type BoxSpacing = 1 | 2 | 3 | 4 | 6 | 8 | 10 | 12 | 16 | 20 | 24 | 40
export type BoxSurface =
  | 'transparent'
  | 'base'
  | 'surface'
  | 'primary'
  | 'primary_subtle'
  | 'secondary'
  | 'secondary_subtle'
  | 'success'
  | 'alert'
  | 'danger'
  | 'inverse'
export type BoxBorder = 1 | 2 | 4
export type BoxBorderTone = 'strong' | 'muted' | 'primary' | 'secondary' | 'success' | 'alert' | 'danger'
export type BoxBorderSide = 'all' | 'x' | 'y' | 'top' | 'right' | 'bottom' | 'left'
export type BoxRadius = 'none' | 'default' | 'squircle'
export type BoxDirection = 'row' | 'col'
export type BoxJustify = 'start' | 'center' | 'end' | 'between' | 'around' | 'evenly'
export type BoxAlign = 'start' | 'center' | 'end' | 'stretch' | 'baseline'

export const GAP_CLASSES: Record<BoxSpacing, string> = {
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

export const PADDING_CLASSES: Record<BoxSpacing, string> = {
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

export interface BoxOptions {
  surface?: BoxSurface
  border?: BoxBorder
  borderTone?: BoxBorderTone
  borderSide?: BoxBorderSide
  radius?: BoxRadius
  padding?: BoxSpacing
  flex?: boolean
  direction?: BoxDirection
  justify?: BoxJustify
  align?: BoxAlign
  wrap?: boolean
  gap?: BoxSpacing
  fill?: boolean
  title?: string
  collapsible?: boolean
  defaultCollapsed?: boolean
  className?: string
  children?: ReactNode
}

export type BoxProps<T extends ElementType> = { as?: T } & BoxOptions &
  Omit<ComponentPropsWithoutRef<T>, 'as' | keyof BoxOptions>

export function isFlexLayout({
  flex,
  direction,
  justify,
  align,
  wrap,
  gap,
}: Pick<BoxOptions, 'flex' | 'direction' | 'justify' | 'align' | 'wrap' | 'gap'>): boolean {
  return flex ?? Boolean(direction || justify || align || wrap || gap)
}

export function isCollapsibleBox({ title, collapsible }: Pick<BoxOptions, 'title' | 'collapsible'>): boolean {
  return Boolean(title && collapsible)
}

export function useBoxState(defaultCollapsed: boolean) {
  const [collapsed, setCollapsed] = useState(defaultCollapsed)
  return {
    collapsed,
    toggleCollapsed: () => setCollapsed((current) => !current),
  }
}

export function joinClasses(...values: Array<string | false | null | undefined>): string {
  return values.filter(Boolean).join(' ')
}

export function chevronClassName(collapsed: boolean): string {
  return joinClasses(s.box__chevron, !collapsed ? s.box__chevron_open : '')
}

export function collapseClassName(collapsed: boolean): string {
  return joinClasses(s.box__collapse, !collapsed ? s.box__collapse_open : '')
}

export function toggleLabel(collapsed: boolean): string {
  return collapsed ? 'Expandir seção' : 'Recolher seção'
}
