import { useId, useState, type ComponentProps, type ReactNode } from 'react'
import type { HugeiconsIcon } from '@hugeicons/react'
import { ViewIcon, ViewOffIcon } from '@hugeicons/core-free-icons'

export type PasswordInputStatus = 'valid' | 'invalid'
export type PasswordInputSize = 'compact' | 'normal' | 'large'
export type PasswordInputIconProps = ComponentProps<typeof HugeiconsIcon>

export interface PasswordInputProps
  extends Omit<ComponentProps<'input'>, 'size' | 'children' | 'className' | 'prefix' | 'type'> {
  label?: string
  message?: string
  icon?: ReactNode
  status?: PasswordInputStatus
  size?: PasswordInputSize
  className?: string
  defaultVisible?: boolean
  showLabel?: string
  hideLabel?: string
}

export function usePasswordInputState({
  id,
  message,
  describedBy,
  defaultVisible = false,
  showLabel = 'Show password',
  hideLabel = 'Hide password',
}: Pick<
  PasswordInputProps,
  'id' | 'message' | 'defaultVisible' | 'showLabel' | 'hideLabel'
> & { describedBy?: string }) {
  const [visible, setVisible] = useState(defaultVisible)
  const generatedId = useId()
  const inputId = id ?? generatedId
  const messageId = `${inputId}-message`

  return {
    inputId,
    messageId,
    visible,
    inputType: visible ? 'text' : 'password',
    describedById: [describedBy, message ? messageId : null].filter(Boolean).join(' '),
    toggleIcon: visible ? ViewIcon : ViewOffIcon,
    toggleLabel: visible ? hideLabel : showLabel,
    toggleVisibility: () => setVisible((current) => !current),
  }
}
