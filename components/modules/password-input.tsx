'use client'

import type { ComponentProps, ReactNode } from 'react'
import { useId, useState } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { ViewIcon, ViewOffIcon } from '@hugeicons/core-free-icons'
import { cva } from 'class-variance-authority'
import s from './password-input.module.scss'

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

type PasswordInputIconProps = ComponentProps<typeof HugeiconsIcon>

function PasswordInputIcon({
  size = 16,
  color = 'currentColor',
  strokeWidth = 2,
  ...props
}: PasswordInputIconProps) {
  return <HugeiconsIcon size={size} color={color} strokeWidth={strokeWidth} {...props} />
}

export interface PasswordInputProps extends Omit<
  ComponentProps<'input'>,
  'size' | 'children' | 'className' | 'prefix' | 'type'
> {
  label?: string
  message?: string
  icon?: ReactNode
  status?: 'valid' | 'invalid'
  size?: 'compact' | 'normal' | 'large'
  className?: string
  defaultVisible?: boolean
  showLabel?: string
  hideLabel?: string
}

export default function PasswordInput({
  label,
  message,
  icon,
  status,
  size,
  id,
  disabled,
  className,
  defaultVisible = false,
  showLabel = 'Show password',
  hideLabel = 'Hide password',
  autoComplete = 'current-password',
  'aria-describedby': describedBy,
  ...rest
}: PasswordInputProps) {
  const [visible, setVisible] = useState(defaultVisible)
  const generatedId = useId()
  const inputId = id ?? generatedId
  const messageId = `${inputId}-message`
  const describedById = [describedBy, message ? messageId : null].filter(Boolean).join(' ')

  return (
    <div
      className={variants({
        size,
        status,
        hasIcon: !!icon,
        hasTrailing: true,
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
          className={s.input__field}
          disabled={disabled}
          aria-invalid={status === 'invalid' ? true : undefined}
          aria-describedby={describedById || undefined}
          autoCapitalize="off"
          autoCorrect="off"
          spellCheck={false}
          {...rest}
          type={visible ? 'text' : 'password'}
          autoComplete={autoComplete}
        />
        <div className={s.input__trailing}>
          <button
            type="button"
            className={s.input__toggle}
            disabled={disabled}
            aria-label={visible ? hideLabel : showLabel}
            aria-pressed={visible}
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => setVisible((current) => !current)}
          >
            <PasswordInputIcon icon={visible ? ViewIcon : ViewOffIcon} />
          </button>
        </div>
      </div>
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
