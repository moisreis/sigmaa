import type { ComponentProps, ReactNode } from 'react'
import Button from '@@/components/modules/button'
import s from './sidebar.module.scss'

// Shared children wrapper props for sidebar slots.
type Props = { children: ReactNode }

// Renders the outer sidebar container element.
function SidebarRoot(props: Props) {
  return <aside className={s.sidebar}>{props.children}</aside>
}

// Renders a logical group wrapper inside the sidebar.
function SidebarGroup(props: Props) {
  return <div className={s.sidebar__group}>{props.children}</div>
}

// Renders the heading label for a sidebar group.
function SidebarGroupTitle(props: Props) {
  return <span className={s.sidebar__group_title}>{props.children}</span>
}

// Renders the button list container for a sidebar group.
function SidebarGroupButtons(props: Props) {
  return <div className={s.sidebar__group_buttons}>{props.children}</div>
}

// Renders a sidebar action button with default styling.
function SidebarButton({
  size = 'compact',
  variant = 'ghost',
  ...props
}: ComponentProps<typeof Button>) {
  return <Button size={size} variant={variant} {...props} />
}

/**
 * @summary
 * Provides the compound sidebar component and its slots.
 *
 * @remarks
 * Attaches `Group`, `GroupTitle`, `GroupButtons`, and
 * `Button` onto the root component.
 *
 * @example
 * ```tsx
 * <Sidebar>
 *   <Sidebar.Group>
 *     <Sidebar.GroupTitle>Menu</Sidebar.GroupTitle>
 *   </Sidebar.Group>
 * </Sidebar>
 * ```
 */
const Sidebar = Object.assign(SidebarRoot, {
  Group: SidebarGroup,
  GroupTitle: SidebarGroupTitle,
  GroupButtons: SidebarGroupButtons,
  Button: SidebarButton,
})

export default Sidebar
