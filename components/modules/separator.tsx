import type { HTMLAttributes } from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import s from './separator.module.scss'

const spacing = {
  1: s.separator__spacing_1,
  2: s.separator__spacing_2,
  3: s.separator__spacing_3,
  4: s.separator__spacing_4,
  6: s.separator__spacing_6,
  8: s.separator__spacing_8,
  10: s.separator__spacing_10,
  12: s.separator__spacing_12,
  16: s.separator__spacing_16,
  20: s.separator__spacing_20,
  24: s.separator__spacing_24,
  40: s.separator__spacing_40,
}

const variants = cva(s.separator, {
  variants: {
    orientation: {
      horizontal: s.separator__horizontal,
      vertical: s.separator__vertical,
    },
    thickness: {
      1: s.separator__thickness_1,
      2: s.separator__thickness_2,
      4: s.separator__thickness_4,
    },
    tone: {
      subtle: s.separator__tone_subtle,
      default: s.separator__tone_default,
      strong: s.separator__tone_strong,
      primary: s.separator__tone_primary,
      secondary: s.separator__tone_secondary,
    },
    spacing,
  },
  defaultVariants: {
    orientation: 'horizontal',
    thickness: 1,
    tone: 'default',
  },
})

interface SeparatorProps
  extends Omit<HTMLAttributes<HTMLDivElement>, 'children'>, VariantProps<typeof variants> {
  decorative?: boolean
}

export default function Separator({
  orientation,
  thickness,
  tone,
  spacing,
  decorative = true,
  className,
  ...rest
}: SeparatorProps) {
  const resolvedOrientation = orientation ?? 'horizontal'
  const a11y = decorative
    ? { role: 'none' as const }
    : { role: 'separator' as const, 'aria-orientation': resolvedOrientation }

  return (
    <div
      {...a11y}
      className={variants({
        orientation: resolvedOrientation,
        thickness,
        tone,
        spacing,
        className,
      })}
      {...rest}
    />
  )
}
