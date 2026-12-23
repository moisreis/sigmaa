import type { ButtonHTMLAttributes, ComponentProps, ReactNode } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { cva } from 'class-variance-authority'
import s from './button.module.scss'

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

interface ButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  label?: string
  icon?: ReactNode
  iconFirst?: boolean
  variant?: 'accent' | 'primary' | 'secondary' | 'tertiary' | 'outline' | 'ghost' | 'danger'
  size?: 'compact' | 'normal' | 'large' | 'icon_compact' | 'icon_normal' | 'icon_large'
}

export default function Button({
  label,
  icon,
  iconFirst = false,
  variant,
  size,
  type = 'button',
  className,
  ...rest
}: ButtonProps) {
  const iconNode = icon && <div>{icon}</div>
  const labelNode = label && <div>{label}</div>

  return (
    <button type={type} className={variants({ variant, size, className })} {...rest}>
      {iconFirst && iconNode}
      {labelNode}
      {!iconFirst && iconNode}
    </button>
  )
}

Button.Icon = ButtonIcon
