import { useId, type ComponentProps, type ReactNode } from 'react'
import type { HugeiconsIcon } from '@hugeicons/react'

export type InputStatus = 'valid' | 'invalid'
export type InputSize = 'compact' | 'normal' | 'large'
export type InputType = 'text' | 'email' | 'tel' | 'url' | 'search'

export type InputIconProps = ComponentProps<typeof HugeiconsIcon>

export interface InputBaseProps
  extends Omit<ComponentProps<'input'>, 'size' | 'children' | 'className' | 'prefix'> {
  label?: string
  helperText?: string
  message?: string
  icon?: ReactNode
  trailing?: ReactNode
  status?: InputStatus
  size?: InputSize
  className?: string
}

export interface InputProps extends Omit<InputBaseProps, 'type' | 'trailing'> {
  type?: InputType
}

export function useInputAccessibility({
  id,
  helperText,
  message,
  describedBy,
}: {
  id?: string
  helperText?: string
  message?: string
  describedBy?: string
}) {
  const generatedId = useId()
  const inputId = id ?? generatedId
  const helperId = `${inputId}-helper`
  const messageId = `${inputId}-message`

  return {
    inputId,
    helperId,
    messageId,
    describedById: [describedBy, helperText ? helperId : null, message ? messageId : null]
      .filter(Boolean)
      .join(' '),
  }
}
