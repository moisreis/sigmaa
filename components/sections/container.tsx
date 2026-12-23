import type { ComponentPropsWithoutRef, ElementType } from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import s from './container.module.scss'

const gap = {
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

const padding = {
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

const fill = { true: s.container__fill, false: null }

const baseVariants = cva(s.container, {
  variants: { padding, fill },
})

const flexVariants = cva(s.container, {
  variants: {
    variant: {
      row: s.container__row,
      row_center: s.container__row_center,
      row_start: s.container__row_start,
      row_end: s.container__row_end,
      row_between: s.container__row_between,
      row_around: s.container__row_around,
      row_middle: s.container__row_middle,
      row_centerMiddle: s.container__row_centerMiddle,
      col: s.container__col,
      col_center: s.container__col_center,
      col_start: s.container__col_start,
      col_end: s.container__col_end,
      col_between: s.container__col_between,
      col_middle: s.container__col_middle,
      col_centerMiddle: s.container__col_centerMiddle,
    },
    align: {
      start: s.container__align_start,
      center: s.container__align_center,
      end: s.container__align_end,
      stretch: s.container__align_stretch,
    },
    wrap: { true: s.container__wrap, false: null },
    gap,
    padding,
    fill,
  },
  defaultVariants: { variant: 'row' },
})

const gridVariants = cva(s.container, {
  variants: {
    columns: {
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
    },
    collapse: { true: s.container__collapse, false: null },
    gap,
    padding,
    fill,
  },
  defaultVariants: { columns: 1 },
})

type PolymorphicProps<T extends ElementType, V> = { as?: T } & V &
  Omit<ComponentPropsWithoutRef<T>, 'as' | keyof V>

function Container<T extends ElementType = 'div'>({
  as,
  padding,
  fill,
  className,
  ...rest
}: PolymorphicProps<T, VariantProps<typeof baseVariants>> & { className?: string }) {
  const Tag: ElementType = as ?? 'div'
  return <Tag className={baseVariants({ padding, fill, className })} {...rest} />
}

function Flex<T extends ElementType = 'div'>({
  as,
  variant,
  align,
  wrap,
  gap,
  padding,
  fill,
  className,
  ...rest
}: PolymorphicProps<T, VariantProps<typeof flexVariants>> & { className?: string }) {
  const Tag: ElementType = as ?? 'div'
  return (
    <Tag
      className={flexVariants({ variant, align, wrap, gap, padding, fill, className })}
      {...rest}
    />
  )
}

function Grid<T extends ElementType = 'div'>({
  as,
  columns,
  collapse,
  gap,
  padding,
  fill,
  className,
  ...rest
}: PolymorphicProps<T, VariantProps<typeof gridVariants>> & { className?: string }) {
  const Tag: ElementType = as ?? 'div'
  return (
    <Tag className={gridVariants({ columns, collapse, gap, padding, fill, className })} {...rest} />
  )
}

Container.Flex = Flex
Container.Grid = Grid

export default Container
