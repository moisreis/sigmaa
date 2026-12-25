import type { ElementType } from 'react'
import { cva } from 'class-variance-authority'
import s from './container.module.scss'
import {
  COLUMNS_CLASSES,
  FILL_CLASSES,
  GAP_CLASSES,
  PADDING_CLASSES,
  type ContainerBaseProps,
  type ContainerFlexProps,
  type ContainerGridProps,
  type PolymorphicProps,
} from './props'

export type {
  ContainerAlign,
  ContainerBaseProps,
  ContainerColumns,
  ContainerFlexProps,
  ContainerGridProps,
  ContainerSpacing,
  ContainerVariant,
  PolymorphicProps,
} from './props'

const baseVariants = cva(s.container, {
  variants: { padding: PADDING_CLASSES, fill: FILL_CLASSES },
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
    gap: GAP_CLASSES,
    padding: PADDING_CLASSES,
    fill: FILL_CLASSES,
  },
  defaultVariants: { variant: 'row' },
})

const gridVariants = cva(s.container, {
  variants: {
    columns: COLUMNS_CLASSES,
    collapse: { true: s.container__collapse, false: null },
    gap: GAP_CLASSES,
    padding: PADDING_CLASSES,
    fill: FILL_CLASSES,
  },
  defaultVariants: { columns: 1 },
})

/**
 * @summary
 * Renders a polymorphic base container.
 *
 * @returns The rendered container element.
 *
 * @example
 * ```tsx
 * <Container padding={4}>...</Container>
 * ```
 */
function Container<T extends ElementType = 'div'>({
  as,
  padding,
  fill,
  className,
  ...rest
}: PolymorphicProps<T, ContainerBaseProps>) {
  const Tag: ElementType = as ?? 'div'
  return <Tag className={baseVariants({ padding, fill, className })} {...rest} />
}

/**
 * @summary
 * Renders a polymorphic flex container.
 *
 * @returns The rendered flex container element.
 *
 * @example
 * ```tsx
 * <Container.Flex variant="col">...</Container.Flex>
 * ```
 */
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
}: PolymorphicProps<T, ContainerFlexProps>) {
  const Tag: ElementType = as ?? 'div'
  return (
    <Tag
      className={flexVariants({ variant, align, wrap, gap, padding, fill, className })}
      {...rest}
    />
  )
}

/**
 * @summary
 * Renders a polymorphic grid container.
 *
 * @returns The rendered grid container element.
 *
 * @example
 * ```tsx
 * <Container.Grid columns={2}>...</Container.Grid>
 * ```
 */
function Grid<T extends ElementType = 'div'>({
  as,
  columns,
  collapse,
  gap,
  padding,
  fill,
  className,
  ...rest
}: PolymorphicProps<T, ContainerGridProps>) {
  const Tag: ElementType = as ?? 'div'
  return (
    <Tag className={gridVariants({ columns, collapse, gap, padding, fill, className })} {...rest} />
  )
}

Container.Flex = Flex
Container.Grid = Grid

export default Container
