import type { ReactNode } from 'react'
import Container from '@@/components/sections/container'
import HeaderBar from '@@/components/groups/headerbar'
import Sidebar from '@@/components/groups/sidebar'

export default function MainLayout({
  children,
}: Readonly<{
  children: ReactNode
}>) {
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
        <Sidebar />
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
