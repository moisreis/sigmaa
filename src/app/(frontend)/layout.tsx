import React from 'react'
import '@@/presentation/css/styles.css'
import { Metadata } from 'next'

export const metadata: Metadata = {
  title: {
    template: '%s · SIGMAA',
    default: 'SIGMAA',
  },
  description: 'Sistema Integrado de Gestão Acadêmica Aplicada',
}

export default async function RootLayout(props: { children: React.ReactNode }) {
  const { children } = props

  return (
    <html lang="pt-BR">
      <body>
        <main>{children}</main>
      </body>
    </html>
  )
}
