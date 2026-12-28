import Container from '@@/components/sections/container'
import { Metadata } from 'next'
import Image from 'next/image'
import AuthBackground from '@@/static/images/backgrounds/Auth_1.jpg'
import Logo from '@@/static/images/identity/logotype_2.svg'
import Heading from '@@/components/modules/heading'
import Separator from '@@/components/modules/separator'
import Button from '@@/components/modules/button'
import { ArrowUpRight01FreeIcons } from '@hugeicons/core-free-icons'
import { redirect } from 'next/navigation'
import { getCurrentUser } from '@@/domains/identity/application/auth-action'
import SignInForm from './sign-in-form'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Entrar',
}

export default async function SignInPage() {
  const user = await getCurrentUser()
  if (user?.role === 'student') redirect('/main/student')
  if (user?.role === 'guardian') redirect('/main/guardian')

  return (
    <>
      <Container.Flex variant="row" style={{ overflow: 'hidden' }}>
        <Container.Flex
          variant="col"
          gap={12}
          padding={24}
          style={{ width: '40vw', height: '100vh', position: 'relative' }}
        >
          <Container.Flex variant="col" gap={4}>
            <Image
              src={Logo}
              width={0}
              height={0}
              alt="SIGMAA"
              style={{
                width: 'fit-content',
                height: '40px',
                marginBottom: 'var(--s-spacing-4)',
              }}
            />
            <Heading
              as="h1"
              size="h2"
              font="display"
              weight="light"
              label="Que bom ter você por aqui"
            />
            <Heading
              as="p"
              size="body"
              tone="muted"
              font="body"
              weight="light"
              label="Acesse com seu e-mail e senha para acompanhar a vida acadêmica em um só lugar."
            />
          </Container.Flex>
          <Separator />
          <Container.Flex variant="col">
            <SignInForm />
            <Container.Flex variant="col" gap={2} style={{ marginTop: 'var(--s-spacing-2)' }}>
              <Button
                label="Esqueceu sua senha?"
                variant="outline"
                icon={<Button.Icon icon={ArrowUpRight01FreeIcons} />}
                type="button"
              />
            </Container.Flex>
          </Container.Flex>
        </Container.Flex>
        <Container.Flex style={{ width: '60vw', height: '100vh', position: 'relative' }}>
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background:
                'linear-gradient(to top, rgb(12 18 14 / 0.78) 0%, ' +
                'rgb(12 18 14 / 0.35) 28%, transparent 58%)',
              pointerEvents: 'none',
              zIndex: 1,
            }}
          />
          <Heading
            style={{
              position: 'absolute',
              bottom: '4rem',
              left: '4rem',
              color: 'var(--s-color-tertiary-50)',
              zIndex: 2,
              paddingRight: '4rem',
            }}
            as="h1"
            size="h3"
            font="display"
            weight="light"
            label="“O correr da vida embrulha tudo. A vida é assim: esquenta e esfria, aperta e daí afrouxa, sossega e depois desinquieta. O que ela quer da gente é coragem.” — Guimarães Rosa"
          />
          <Image
            src={AuthBackground}
            height={1500}
            width={1500}
            alt=""
            style={{
              height: '100vh',
              width: '60vw',
              objectFit: 'cover',
            }}
          />
        </Container.Flex>
      </Container.Flex>
    </>
  )
}
