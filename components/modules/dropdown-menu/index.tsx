'use client'

import type { ComponentProps } from 'react'
import { DropdownMenu as Primitive } from 'radix-ui'
import Button from '../button'
import {
  BUTTON_SIZE,
  BUTTON_VARIANT,
  CONTENT_ALIGN,
  CONTENT_SIDE_OFFSET,
  slotClassName,
  type DropdownMenuButtonProps,
} from './classes'

export type { DropdownMenuButtonProps } from './classes'

function DropdownMenuRoot(props: ComponentProps<typeof Primitive.Root>) {
  return <Primitive.Root {...props} />
}

function DropdownMenuTrigger({
  asChild,
  className,
  ...props
}: ComponentProps<typeof Primitive.Trigger>) {
  return (
    <Primitive.Trigger
      asChild={asChild}
      className={asChild ? className : slotClassName('trigger', className)}
      {...props}
    />
  )
}

function DropdownMenuContent({
  sideOffset = CONTENT_SIDE_OFFSET,
  align = CONTENT_ALIGN,
  className,
  ...props
}: ComponentProps<typeof Primitive.Content>) {
  return (
    <Primitive.Portal>
      <Primitive.Content
        sideOffset={sideOffset}
        align={align}
        className={slotClassName('content', className)}
        {...props}
      />
    </Primitive.Portal>
  )
}

function DropdownMenuGroup({ className, ...props }: ComponentProps<typeof Primitive.Group>) {
  return <Primitive.Group className={slotClassName('group', className)} {...props} />
}

function DropdownMenuLabel({ className, ...props }: ComponentProps<typeof Primitive.Label>) {
  return <Primitive.Label className={slotClassName('label', className)} {...props} />
}

function DropdownMenuSeparator({
  className,
  ...props
}: ComponentProps<typeof Primitive.Separator>) {
  return <Primitive.Separator className={slotClassName('separator', className)} {...props} />
}

function DropdownMenuButton({
  size = BUTTON_SIZE,
  variant = BUTTON_VARIANT,
  disabled,
  onSelect,
  className,
  ...props
}: DropdownMenuButtonProps) {
  return (
    <Primitive.Item asChild disabled={disabled} onSelect={onSelect}>
      <Button
        size={size}
        variant={variant}
        disabled={disabled}
        className={slotClassName('item', className)}
        {...props}
      />
    </Primitive.Item>
  )
}

const DropdownMenu = Object.assign(DropdownMenuRoot, {
  Trigger: DropdownMenuTrigger,
  Content: DropdownMenuContent,
  Group: DropdownMenuGroup,
  Label: DropdownMenuLabel,
  Separator: DropdownMenuSeparator,
  Button: DropdownMenuButton,
})

/**
 * @summary
 * Compound dropdown menu built on Radix primitives and Button.
 *
 * @returns The rendered dropdown menu root with attached slots.
 *
 * @example
 * ```tsx
 * <DropdownMenu>
 *   <DropdownMenu.Trigger>...</DropdownMenu.Trigger>
 *   <DropdownMenu.Content>...</DropdownMenu.Content>
 * </DropdownMenu>
 * ```
 */
export default DropdownMenu
