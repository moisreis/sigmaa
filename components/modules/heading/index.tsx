import type { ElementType } from 'react'
import { cva } from 'class-variance-authority'
import s from './heading.module.scss'
import { resolveHeadingSize, type HeadingProps, type HeadingTag } from './props'

export type {
  HeadingAlign,
  HeadingFont,
  HeadingProps,
  HeadingSize,
  HeadingTag,
  HeadingTone,
  HeadingVariantProps,
  HeadingWeight,
} from './props'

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
      heading: s.heading__heading,
      body: s.heading__body,
      muted: s.heading__muted,
      primary: s.heading__primary,
      secondary: s.heading__secondary,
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

/**
 * @summary
 * Renders a semantic heading or text element with typography variants.
 *
 * @param props - Props of the component.
 * @param props.as - HTML element to render (defaults to `h2`).
 * @param props.label - Text content.
 * @param props.size - Typography size variant.
 * @param props.weight - Font weight variant.
 * @param props.tone - Color tone variant.
 * @param props.align - Text alignment variant.
 * @param props.font - Font family variant.
 * @param props.truncate - Enables text truncation.
 *
 * @returns The rendered typography element.
 *
 * @example
 * ```tsx
 * <Heading as="h1" label="SIGMAA" />
 * ```
 */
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
  const resolvedSize = resolveHeadingSize(Tag as string, size)

  return (
    <Tag
      className={variants({ size: resolvedSize, weight, tone, align, font, truncate, className })}
      {...rest}
    >
      {label}
    </Tag>
  )
}
