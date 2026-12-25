import type { HTMLAttributes } from 'react'
import s from './separator.module.scss'

export type SeparatorOrientation = 'horizontal' | 'vertical'
export type SeparatorThickness = 1 | 2 | 4
export type SeparatorTone = 'subtle' | 'default' | 'strong' | 'primary' | 'secondary'
export type SeparatorSpacing = 1 | 2 | 3 | 4 | 6 | 8 | 10 | 12 | 16 | 20 | 24 | 40

export const SPACING_CLASSES: Record<SeparatorSpacing, string> = {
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

export interface SeparatorProps
  extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  orientation?: SeparatorOrientation
  thickness?: SeparatorThickness
  tone?: SeparatorTone
  spacing?: SeparatorSpacing
  decorative?: boolean
}

export function resolveSeparatorA11y(decorative: boolean, resolvedOrientation: SeparatorOrientation) {
  return decorative
    ? { role: 'none' as const }
    : { role: 'separator' as const, 'aria-orientation': resolvedOrientation }
}
