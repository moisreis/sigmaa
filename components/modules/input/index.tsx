'use client'

import { HugeiconsIcon } from '@hugeicons/react'
import { cva } from 'class-variance-authority'
import s from './input.module.scss'
import { useInputAccessibility, type InputBaseProps, type InputIconProps, type InputProps } from './props'

export type { InputBaseProps, InputIconProps, InputProps, InputSize, InputStatus, InputType } from './props'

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

function InputIcon({
  size = 16,
  color = 'currentColor',
  strokeWidth = 2,
  ...props
}: InputIconProps) {
  return <HugeiconsIcon size={size} color={color} strokeWidth={strokeWidth} {...props} />
}

/**
 * @summary
 * Renders a labeled input with status, icon, helper and message slots.
 *
 * @param props - Props of the component.
 * @param props.label - Optional field label.
 * @param props.helperText - Optional helper text below the input.
 * @param props.message - Optional validation/status message.
 * @param props.icon - Optional leading icon.
 * @param props.trailing - Optional trailing element.
 * @param props.status - Validation status.
 * @param props.size - Visual size variant.
 *
 * @returns The rendered input block.
 *
 * @example
 * ```tsx
 * <InputBase label="Matrícula" />
 * ```
 */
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
  const accessibility = useInputAccessibility({ id, helperText, message, describedBy })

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
        <label className={s.input__label} htmlFor={accessibility.inputId}>
          {label}
        </label>
      )}
      <div className={s.input__control}>
        {icon && <div className={s.input__icon}>{icon}</div>}
        <input
          id={accessibility.inputId}
          type={type}
          className={s.input__field}
          disabled={disabled}
          aria-invalid={status === 'invalid' ? true : undefined}
          aria-describedby={accessibility.describedById || undefined}
          {...rest}
        />
        {trailing && <div className={s.input__trailing}>{trailing}</div>}
      </div>
      {helperText && (
        <p id={accessibility.helperId} className={s.input__helper}>
          {helperText}
        </p>
      )}
      {message && (
        <p
          id={accessibility.messageId}
          className={s.input__message}
          role={status === 'invalid' ? 'alert' : undefined}
        >
          {message}
        </p>
      )}
    </div>
  )
}

/**
 * @summary
 * Renders a standard text-like input.
 *
 * @returns The rendered input block.
 *
 * @example
 * ```tsx
 * <Input label="Matrícula" name="registrationNumber" />
 * ```
 */
export default function Input(props: InputProps) {
  return <InputBase {...props} />
}

Input.Icon = InputIcon
