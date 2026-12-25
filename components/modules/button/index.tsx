import type { ComponentProps } from 'react'
import { LoaderCircleIcon } from '@hugeicons/core-free-icons'
import { HugeiconsIcon } from '@hugeicons/react'
import { cva } from 'class-variance-authority'
import s from './button.module.scss'
import { resolveButtonState, type ButtonProps } from './state'

export type { ButtonProps, ButtonSize, ButtonVariant } from './state'

const variants = cva(s.button, {
  variants: {
    variant: {
      accent: s.button__accent,
      primary: s.button__primary,
      secondary: s.button__secondary,
      tertiary: s.button__tertiary,
      outline: s.button__outline,
      ghost: s.button__ghost,
      danger: s.button__danger,
    },
    size: {
      compact: s.button__compact,
      normal: s.button__normal,
      large: s.button__large,
      icon_compact: s.button__icon_compact,
      icon_normal: s.button__icon_normal,
      icon_large: s.button__icon_large,
    },
  },
  defaultVariants: {
    variant: 'accent',
    size: 'normal',
  },
})

type ButtonIconProps = ComponentProps<typeof HugeiconsIcon>

function ButtonIcon({
  size = 16,
  color = 'currentColor',
  strokeWidth = 2,
  ...props
}: ButtonIconProps) {
  return <HugeiconsIcon size={size} color={color} strokeWidth={strokeWidth} {...props} />
}

/**
 * @summary
 * Renders an action button with optional icon and loading spinner.
 *
 * @param props - Props of the component.
 * @param props.label - Optional text label.
 * @param props.icon - Optional icon node.
 * @param props.iconFirst - Places the icon before the label.
 * @param props.loading - Replaces content with a spinner and disables the button.
 * @param props.variant - Visual variant.
 * @param props.size - Visual size variant.
 *
 * @returns The rendered button element.
 *
 * @example
 * ```tsx
 * <Button label="Salvar" variant="primary" />
 * ```
 */
export default function Button({
  label,
  icon,
  iconFirst = false,
  loading = false,
  variant,
  size,
  type = 'button',
  className,
  disabled,
  ...rest
}: ButtonProps) {
  const state = resolveButtonState({ loading, disabled })
  const iconNode = icon && <div>{icon}</div>
  const labelNode = label && <div>{label}</div>

  return (
    <button
      type={type}
      className={variants({ variant, size, className })}
      disabled={state.disabled}
      aria-busy={state.ariaBusy}
      {...rest}
    >
      {state.loading ? (
        <div className={s.button__spinner} aria-hidden="true">
          <HugeiconsIcon icon={LoaderCircleIcon} size={18} color="currentColor" strokeWidth={2} />
        </div>
      ) : (
        <>
          {iconFirst && iconNode}
          {labelNode}
          {!iconFirst && iconNode}
        </>
      )}
    </button>
  )
}

Button.Icon = ButtonIcon
