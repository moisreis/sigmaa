import type { ComponentProps } from 'react'
import { DropdownMenu as Primitive } from 'radix-ui'
import Button from './button'
import s from './dropdown-menu.module.scss'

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
      className={asChild ? className : [s.dropdown__trigger, className].filter(Boolean).join(' ')}
      {...props}
    />
  )
}

function DropdownMenuContent({
  sideOffset = 8,
  align = 'end',
  className,
  ...props
}: ComponentProps<typeof Primitive.Content>) {
  return (
    <Primitive.Portal>
      <Primitive.Content
        sideOffset={sideOffset}
        align={align}
        className={[s.dropdown__content, className].filter(Boolean).join(' ')}
        {...props}
      />
    </Primitive.Portal>
  )
}

function DropdownMenuGroup({ className, ...props }: ComponentProps<typeof Primitive.Group>) {
  return (
    <Primitive.Group
      className={[s.dropdown__group, className].filter(Boolean).join(' ')}
      {...props}
    />
  )
}

function DropdownMenuLabel({ className, ...props }: ComponentProps<typeof Primitive.Label>) {
  return (
    <Primitive.Label
      className={[s.dropdown__label, className].filter(Boolean).join(' ')}
      {...props}
    />
  )
}

function DropdownMenuSeparator({
  className,
  ...props
}: ComponentProps<typeof Primitive.Separator>) {
  return (
    <Primitive.Separator
      className={[s.dropdown__separator, className].filter(Boolean).join(' ')}
      {...props}
    />
  )
}

type DropdownMenuButtonProps = ComponentProps<typeof Button> &
  Pick<ComponentProps<typeof Primitive.Item>, 'onSelect'>

function DropdownMenuButton({
  size = 'compact',
  variant = 'ghost',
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
        className={[s.dropdown__item, className].filter(Boolean).join(' ')}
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

export default DropdownMenu
