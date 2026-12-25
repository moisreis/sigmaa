import type { ButtonHTMLAttributes, ReactNode } from 'react'

export type ButtonVariant =
  | 'accent'
  | 'primary'
  | 'secondary'
  | 'tertiary'
  | 'outline'
  | 'ghost'
  | 'danger'

export type ButtonSize =
  | 'compact'
  | 'normal'
  | 'large'
  | 'icon_compact'
  | 'icon_normal'
  | 'icon_large'

export interface ButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  label?: string
  icon?: ReactNode
  iconFirst?: boolean
  loading?: boolean
  variant?: ButtonVariant
  size?: ButtonSize
}

export function resolveButtonState({ loading = false, disabled }: Pick<ButtonProps, 'loading' | 'disabled'>) {
  return {
    loading,
    disabled: disabled || loading,
    ariaBusy: loading || undefined,
  }
}
