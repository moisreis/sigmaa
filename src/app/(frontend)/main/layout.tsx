import type { ReactNode } from 'react'
import { redirect } from 'next/navigation'
import Container from '@@/components/sections/container'
import HeaderBar from '@@/components/groups/headerbar'
import AppSidebar from '@@/components/groups/sidebar'
import { getCurrentUser } from '@@/domains/identity/application/auth-action'

export const dynamic = 'force-dynamic'

export default async function MainLayout({
  children,
}: Readonly<{
  children: ReactNode
}>) {
  const user = await getCurrentUser()
  if (!user || (user.role !== 'student' && user.role !== 'guardian') || user.active === false) {
    redirect('/sign-in')
  }

  return (
    <Container.Flex
      variant="col"
      style={{
        width: '100vw',
        height: '100vh',
      }}
    >
      <Container.Flex
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 9999,
        }}
      >
        <HeaderBar />
      </Container.Flex>
      <Container.Flex
        variant="row"
        style={{
          width: '100vw',
        }}
      >
        <AppSidebar />
        <Container.Flex
          variant="col"
          style={{
            gap: 'var(--s-spacing-4)',
            padding: 'var(--s-spacing-2) var(--s-spacing-4)',
            width: '100%',
          }}
        >
          {children}
        </Container.Flex>
      </Container.Flex>
    </Container.Flex>
  )
}
