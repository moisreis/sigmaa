'use client'

import { HugeiconsIcon } from '@hugeicons/react'
import { cva } from 'class-variance-authority'
import s from './password-input.module.scss'
import { usePasswordInputState, type PasswordInputIconProps, type PasswordInputProps } from './props'

export type {
  PasswordInputIconProps,
  PasswordInputProps,
  PasswordInputSize,
  PasswordInputStatus,
} from './props'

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

function PasswordInputIcon({
  size = 16,
  color = 'currentColor',
  strokeWidth = 2,
  ...props
}: PasswordInputIconProps) {
  return <HugeiconsIcon size={size} color={color} strokeWidth={strokeWidth} {...props} />
}

/**
 * @summary
 * Renders a password input with visibility toggle.
 *
 * @param props - Props of the component.
 * @param props.label - Optional field label.
 * @param props.message - Optional validation/status message.
 * @param props.icon - Optional leading icon.
 * @param props.status - Validation status.
 * @param props.size - Visual size variant.
 * @param props.defaultVisible - Initial visibility state.
 * @param props.showLabel - Accessible label when password is hidden.
 * @param props.hideLabel - Accessible label when password is visible.
 *
 * @returns The rendered password input block.
 *
 * @example
 * ```tsx
 * <PasswordInput label="Senha" name="password" />
 * ```
 */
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
  const state = usePasswordInputState({ id, message, describedBy, defaultVisible, showLabel, hideLabel })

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
        <label className={s.input__label} htmlFor={state.inputId}>
          {label}
        </label>
      )}
      <div className={s.input__control}>
        {icon && <div className={s.input__icon}>{icon}</div>}
        <input
          id={state.inputId}
          className={s.input__field}
          disabled={disabled}
          aria-invalid={status === 'invalid' ? true : undefined}
          aria-describedby={state.describedById || undefined}
          autoCapitalize="off"
          autoCorrect="off"
          spellCheck={false}
          {...rest}
          type={state.inputType}
          autoComplete={autoComplete}
        />
        <div className={s.input__trailing}>
          <button
            type="button"
            className={s.input__toggle}
            disabled={disabled}
            aria-label={state.toggleLabel}
            aria-pressed={state.visible}
            onMouseDown={(event) => event.preventDefault()}
            onClick={state.toggleVisibility}
          >
            <PasswordInputIcon icon={state.toggleIcon} />
          </button>
        </div>
      </div>
      {message && (
        <p
          id={state.messageId}
          className={s.input__message}
          role={status === 'invalid' ? 'alert' : undefined}
        >
          {message}
        </p>
      )}
    </div>
  )
}
