import type { ComponentProps } from 'react'
import { DropdownMenu as Primitive } from 'radix-ui'
import type Button from '../button'
import s from './dropdown-menu.module.scss'

export const CONTENT_SIDE_OFFSET = 8
export const CONTENT_ALIGN = 'end'
export const BUTTON_SIZE = 'compact'
export const BUTTON_VARIANT = 'ghost'

export type DropdownMenuButtonProps = ComponentProps<typeof Button> &
  Pick<ComponentProps<typeof Primitive.Item>, 'onSelect'>

const slots = {
  trigger: s.dropdown__trigger,
  content: s.dropdown__content,
  group: s.dropdown__group,
  label: s.dropdown__label,
  separator: s.dropdown__separator,
  item: s.dropdown__item,
}

export type DropdownMenuSlot = keyof typeof slots

export function slotClassName(slot: DropdownMenuSlot, className?: string): string {
  return [slots[slot], className].filter(Boolean).join(' ')
}
