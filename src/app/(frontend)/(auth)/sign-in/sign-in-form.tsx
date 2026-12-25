'use client'

import { useActionState } from 'react'
import { useFormStatus } from 'react-dom'
import { ArrowRight02Icon } from '@hugeicons/core-free-icons'
import Button from '@@/components/modules/button'
import Form from '@@/components/modules/form'
import Input from '@@/components/modules/input'
import PasswordInput from '@@/components/modules/password-input'
import Container from '@@/components/sections/container'
import { loginPortalAction, type SignInState } from '@@/domains/identity/application/auth-actions'

const initialState: SignInState = {}

function SubmitButton() {
  const { pending } = useFormStatus()
  return (
    <Button
      type="submit"
      label="Entrar"
      variant="primary"
      loading={pending}
      icon={<Button.Icon icon={ArrowRight02Icon} />}
    />
  )
}

export default function SignInForm() {
  const [state, action] = useActionState(loginPortalAction, initialState)

  return (
    <Form action={action}>
      <Container.Flex variant="col" gap={4}>
        {state.errors?.form && (
          <p
            role="alert"
            style={{ color: 'var(--s-color-danger-700)', fontSize: 'var(--s-font-size-2)' }}
          >
            {state.errors.form}
          </p>
        )}
        <Input
          label="Matrícula"
          name="registrationNumber"
          type="text"
          placeholder="Digite sua matrícula"
          autoComplete="username"
          defaultValue={state.values?.registrationNumber}
          status={state.errors?.registrationNumber ? 'invalid' : undefined}
          message={state.errors?.registrationNumber}
          required
        />
        <PasswordInput
          label="Senha"
          name="password"
          placeholder="Digite sua senha"
          status={state.errors?.password ? 'invalid' : undefined}
          message={state.errors?.password}
          required
        />
        <Container.Flex variant="col" gap={2}>
          <SubmitButton />
        </Container.Flex>
      </Container.Flex>
    </Form>
  )
}
