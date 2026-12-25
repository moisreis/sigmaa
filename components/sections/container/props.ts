import type { ComponentPropsWithoutRef, ElementType } from 'react'
import s from './container.module.scss'

export type ContainerSpacing = 1 | 2 | 3 | 4 | 6 | 8 | 10 | 12 | 16 | 20 | 24 | 40
export type ContainerVariant =
  | 'row'
  | 'row_center'
  | 'row_start'
  | 'row_end'
  | 'row_between'
  | 'row_around'
  | 'row_middle'
  | 'row_centerMiddle'
  | 'col'
  | 'col_center'
  | 'col_start'
  | 'col_end'
  | 'col_between'
  | 'col_middle'
  | 'col_centerMiddle'
export type ContainerAlign = 'start' | 'center' | 'end' | 'stretch'
export type ContainerColumns = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 | 15 | 16

export const GAP_CLASSES: Record<ContainerSpacing, string> = {
  1: s.container__gap_1,
  2: s.container__gap_2,
  3: s.container__gap_3,
  4: s.container__gap_4,
  6: s.container__gap_6,
  8: s.container__gap_8,
  10: s.container__gap_10,
  12: s.container__gap_12,
  16: s.container__gap_16,
  20: s.container__gap_20,
  24: s.container__gap_24,
  40: s.container__gap_40,
}

export const PADDING_CLASSES: Record<ContainerSpacing, string> = {
  1: s.container__padding_1,
  2: s.container__padding_2,
  3: s.container__padding_3,
  4: s.container__padding_4,
  6: s.container__padding_6,
  8: s.container__padding_8,
  10: s.container__padding_10,
  12: s.container__padding_12,
  16: s.container__padding_16,
  20: s.container__padding_20,
  24: s.container__padding_24,
  40: s.container__padding_40,
}

export const FILL_CLASSES = { true: s.container__fill, false: null }

export const COLUMNS_CLASSES: Record<ContainerColumns, string> = {
  1: s.container__cols_1,
  2: s.container__cols_2,
  3: s.container__cols_3,
  4: s.container__cols_4,
  5: s.container__cols_5,
  6: s.container__cols_6,
  7: s.container__cols_7,
  8: s.container__cols_8,
  9: s.container__cols_9,
  10: s.container__cols_10,
  11: s.container__cols_11,
  12: s.container__cols_12,
  13: s.container__cols_13,
  14: s.container__cols_14,
  15: s.container__cols_15,
  16: s.container__cols_16,
}

export interface ContainerBaseProps {
  padding?: ContainerSpacing
  fill?: boolean
  className?: string
}

export interface ContainerFlexProps extends ContainerBaseProps {
  variant?: ContainerVariant
  align?: ContainerAlign
  wrap?: boolean
  gap?: ContainerSpacing
}

export interface ContainerGridProps extends ContainerBaseProps {
  columns?: ContainerColumns
  collapse?: boolean
  gap?: ContainerSpacing
}

export type PolymorphicProps<T extends ElementType, V> = { as?: T } & V &
  Omit<ComponentPropsWithoutRef<T>, 'as' | keyof V>
