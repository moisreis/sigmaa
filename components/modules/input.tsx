import type { ComponentProps, ReactNode } from 'react'
import { useId } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { cva } from 'class-variance-authority'
import s from './input.module.scss'

const variants = cva(s.input, {
  variants: {
    size: {
      compact: s.input__compact,
      normal: s.input__normal,
      large: s.input__large,
    },
    status: {
      valid: s.input__valid,
      invalid: s.input__invalid,
    },
    hasIcon: { true: s.input__has_icon, false: null },
    hasTrailing: { true: s.input__has_trailing, false: null },
    disabled: { true: s.input__disabled, false: null },
  },
  defaultVariants: {
    size: 'normal',
  },
})

type InputIconProps = ComponentProps<typeof HugeiconsIcon>

function InputIcon({
  size = 16,
  color = 'currentColor',
  strokeWidth = 2,
  ...props
}: InputIconProps) {
  return <HugeiconsIcon size={size} color={color} strokeWidth={strokeWidth} {...props} />
}

export interface InputBaseProps extends Omit<
  ComponentProps<'input'>,
  'size' | 'children' | 'className' | 'prefix'
> {
  label?: string
  helperText?: string
  message?: string
  icon?: ReactNode
  trailing?: ReactNode
  status?: 'valid' | 'invalid'
  size?: 'compact' | 'normal' | 'large'
  className?: string
}

export function InputBase({
  label,
  helperText,
  message,
  icon,
  trailing,
  type = 'text',
  status,
  size,
  id,
  disabled,
  className,
  'aria-describedby': describedBy,
  ...rest
}: InputBaseProps) {
  const generatedId = useId()
  const inputId = id ?? generatedId
  const helperId = `${inputId}-helper`
  const messageId = `${inputId}-message`
  const describedById = [describedBy, helperText ? helperId : null, message ? messageId : null]
    .filter(Boolean)
    .join(' ')

  return (
    <div
      className={variants({
        size,
        status,
        hasIcon: !!icon,
        hasTrailing: !!trailing,
        disabled: !!disabled,
        className,
      })}
    >
      {label && (
        <label className={s.input__label} htmlFor={inputId}>
          {label}
        </label>
      )}
      <div className={s.input__control}>
        {icon && <div className={s.input__icon}>{icon}</div>}
        <input
          id={inputId}
          type={type}
          className={s.input__field}
          disabled={disabled}
          aria-invalid={status === 'invalid' ? true : undefined}
          aria-describedby={describedById || undefined}
          {...rest}
        />
        {trailing && <div className={s.input__trailing}>{trailing}</div>}
      </div>
      {helperText && (
        <p id={helperId} className={s.input__helper}>
          {helperText}
        </p>
      )}
      {message && (
        <p
          id={messageId}
          className={s.input__message}
          role={status === 'invalid' ? 'alert' : undefined}
        >
          {message}
        </p>
      )}
    </div>
  )
}

type InputType = 'text' | 'email' | 'tel' | 'url' | 'search'

export interface InputProps extends Omit<InputBaseProps, 'type' | 'trailing'> {
  type?: InputType
}

export default function Input(props: InputProps) {
  return <InputBase {...props} />
}

Input.Icon = InputIcon
