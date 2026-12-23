'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import Button from '@@/components/modules/button'
import { navigation } from './navigation'
import Sidebar from './sidebar'

/**
 * @summary
 * Renders grouped navigation items for a user role.
 *
 * @param props - Props of the component.
 * @param props.role - Role key used to select navigation groups.
 *
 * @returns The rendered sidebar navigation element.
 *
 * @example
 * ```tsx
 * <SidebarNav role="student"/>
 * ```
 */
export default function SidebarNav(props: { role: keyof typeof navigation }) {
  // Current route path used to highlight active links.
  const pathname = usePathname()

  return (
    <Sidebar>
      {navigation[props.role].map((group) => (
        <Sidebar.Group key={group.title}>
          <Sidebar.GroupTitle>{group.title}</Sidebar.GroupTitle>
          <Sidebar.GroupButtons>
            {group.items.map(({ label, icon, href, exact }) => {
              const active =
                !!href && (pathname === href || (!exact && pathname.startsWith(`${href}/`)))
              const button = (
                <Sidebar.Button
                  variant={active ? 'accent' : 'ghost'}
                  label={label}
                  icon={<Button.Icon icon={icon} />}
                  disabled={!href}
                />
              )

              return href ? (
                <Link
                  key={label}
                  href={href}
                  aria-current={active ? 'page' : undefined}
                  style={{
                    display: 'block',
                    width: '100%',
                    textDecoration: 'none',
                  }}
                >
                  {button}
                </Link>
              ) : (
                <div key={label} style={{ width: '100%' }}>
                  {button}
                </div>
              )
            })}
          </Sidebar.GroupButtons>
        </Sidebar.Group>
      ))}
    </Sidebar>
  )
}
