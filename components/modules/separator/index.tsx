import { cva } from 'class-variance-authority'
import s from './separator.module.scss'
import { resolveSeparatorA11y, SPACING_CLASSES, type SeparatorProps } from './props'

export type {
  SeparatorOrientation,
  SeparatorProps,
  SeparatorSpacing,
  SeparatorThickness,
  SeparatorTone,
} from './props'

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
      subtle: s.separator__subtle,
      default: s.separator__default,
      strong: s.separator__strong,
      primary: s.separator__primary,
      secondary: s.separator__secondary,
    },
    spacing: SPACING_CLASSES,
  },
  defaultVariants: {
    orientation: 'horizontal',
    thickness: 1,
    tone: 'default',
  },
})

/**
 * @summary
 * Renders a decorative or semantic horizontal/vertical separator.
 *
 * @param props - Props of the component.
 * @param props.orientation - Separator axis (defaults to `horizontal`).
 * @param props.thickness - Line thickness variant.
 * @param props.tone - Color tone variant.
 * @param props.spacing - Margin spacing variant.
 * @param props.decorative - Hides separator semantics from assistive tech.
 *
 * @returns The rendered separator element.
 *
 * @example
 * ```tsx
 * <Separator spacing={4} />
 * ```
 */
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
  const a11y = resolveSeparatorA11y(decorative, resolvedOrientation)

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
