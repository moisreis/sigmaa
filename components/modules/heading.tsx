import type { ComponentPropsWithoutRef, ElementType } from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import s from './heading.module.scss'

const variants = cva(s.heading, {
  variants: {
    size: {
      display: s.heading__display,
      h1: s.heading__h1,
      h2: s.heading__h2,
      h3: s.heading__h3,
      h4: s.heading__h4,
      h5: s.heading__h5,
      h6: s.heading__h6,
      body: s.heading__body,
      small: s.heading__small,
      caption: s.heading__caption,
    },
    weight: {
      light: s.heading__light,
      regular: s.heading__regular,
      medium: s.heading__medium,
      bold: s.heading__bold,
    },
    tone: {
      heading: s.heading__tone_heading,
      body: s.heading__tone_body,
      muted: s.heading__tone_muted,
      primary: s.heading__tone_primary,
      secondary: s.heading__tone_secondary,
    },
    align: {
      start: s.heading__align_start,
      center: s.heading__align_center,
      end: s.heading__align_end,
    },
    font: {
      heading: s.heading__font_heading,
      body: s.heading__font_body,
      display: s.heading__font_display,
    },
    truncate: { true: s.heading__truncate, false: null },
  },
  defaultVariants: {
    size: 'h2',
    weight: 'medium',
    tone: 'heading',
  },
})

type HeadingTag = 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6' | 'p' | 'span' | 'div'

type HeadingVariantProps = VariantProps<typeof variants>

type HeadingProps<T extends HeadingTag> = { as?: T; label: string } & HeadingVariantProps &
  Omit<ComponentPropsWithoutRef<T>, 'as' | 'children' | 'label' | keyof HeadingVariantProps>

export default function Heading<T extends HeadingTag = 'h2'>({
  as,
  label,
  size,
  weight,
  tone,
  align,
  font,
  truncate,
  className,
  ...rest
}: HeadingProps<T> & { className?: string }) {
  const Tag: ElementType = as ?? 'h2'
  const resolvedSize =
    size ?? (/^h[1-6]$/.test(Tag as string) ? (Tag as HeadingVariantProps['size']) : undefined)

  return (
    <Tag
      className={variants({ size: resolvedSize, weight, tone, align, font, truncate, className })}
      {...rest}
    >
      {label}
    </Tag>
  )
}
