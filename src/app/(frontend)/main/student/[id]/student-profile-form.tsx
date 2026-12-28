'use client'

import { useActionState } from 'react'
import { useFormStatus } from 'react-dom'
import { FloppyDiskIcon } from '@hugeicons/core-free-icons'
import AvatarPicker from '@@/components/modules/avatar-picker'
import Button from '@@/components/modules/button'
import Form from '@@/components/modules/form'
import Input from '@@/components/modules/input'
import Box from '@@/components/sections/box'
import Container from '@@/components/sections/container'
import { updateStudentProfileAction, type ProfileState } from '@@/domains/identity/application/auth-action'

type Props = {
  studentId: string
  initial: {
    name: string
    cpf: string
    birthDate: string
    raceColor: string
    guardian: string
    phone: string
    email: string
    registrationNumber: string
    className: string
    gradeLevel: string
    city: string
    state: string
    street: string
    neighborhood: string
    number: string
    avatarUrl?: string | null
  }
}

function SaveButton() {
  const { pending } = useFormStatus()
  return (
    <Button
      type="submit"
      label="Salvar alterações"
      variant="primary"
      loading={pending}
      icon={<Button.Icon icon={FloppyDiskIcon} />}
    />
  )
}

export default function StudentProfileForm({ studentId, initial }: Props) {
  const [state, action] = useActionState(updateStudentProfileAction.bind(null, studentId), {
    values: { phone: initial.phone, email: initial.email },
  } as ProfileState)

  const phone = state.values?.phone ?? initial.phone
  const email = state.values?.email ?? initial.email

  return (
    <Form action={action}>
      <Container.Flex
        variant="col"
        style={{
          gap: 'var(--s-spacing-6)',
          width: '100%',
          paddingLeft: 'var(--s-spacing-2)',
          paddingRight: 'var(--s-spacing-2)',
        }}
      >
        {state.errors?.form && (
          <div role="alert" style={{ display: 'flex' }}>
            <Button
              type="button"
              size="compact"
              variant="danger"
              label={state.errors.form}
              disabled
              style={{ opacity: 1, cursor: 'default' }}
            />
          </div>
        )}
        {state.ok && state.message && (
          <div role="status" aria-live="polite" style={{ display: 'flex' }}>
            <Button
              type="button"
              size="compact"
              variant="primary"
              label={state.message}
              disabled
              style={{ opacity: 1, cursor: 'default' }}
            />
          </div>
        )}

        <Box surface="transparent" border={1} padding={6} title="Dados do Aluno">
          <Container.Flex variant="col" style={{ gap: 'var(--s-spacing-6)' }}>
            <div>
              <AvatarPicker currentUrl={initial.avatarUrl} />
              {state.errors?.avatar && (
                <p
                  role="alert"
                  style={{
                    color: 'var(--s-color-danger-700)',
                    fontSize: 'var(--s-font-size-1)',
                    marginTop: 'var(--s-spacing-2)',
                  }}
                >
                  {state.errors.avatar}
                </p>
              )}
            </div>
            <Input
              label="Nome"
              size="compact"
              type="text"
              defaultValue={initial.name}
              disabled
              helperText="Esta informação é controlada pela administração e não pode ser editada."
            />
            <Input
              label="CPF"
              size="compact"
              type="text"
              defaultValue={initial.cpf}
              disabled
              helperText="Esta informação é controlada pela administração e não pode ser editada."
            />
            <Input
              label="Data de nascimento"
              size="compact"
              type="text"
              defaultValue={initial.birthDate}
              disabled
              helperText="Esta informação é controlada pela administração e não pode ser editada."
            />
            <Input
              label="Raça ou cor"
              size="compact"
              type="text"
              defaultValue={initial.raceColor}
              disabled
              helperText="Esta informação é controlada pela administração e não pode ser editada."
            />
            <Input
              label="Responsável"
              size="compact"
              type="text"
              defaultValue={initial.guardian}
              disabled
              helperText="Esta informação é controlada pela administração e não pode ser editada."
            />
            <Input
              label="Telefone"
              name="phone"
              size="compact"
              type="text"
              defaultValue={phone}
              placeholder="+55 (00) 0 0000-0000"
            />
            <Input
              label="E-mail"
              name="email"
              size="compact"
              type="email"
              defaultValue={email}
              placeholder="seuemail@exemplo.com"
              status={state.errors?.email ? 'invalid' : undefined}
              message={state.errors?.email}
            />
          </Container.Flex>
        </Box>

        <Box surface="transparent" border={1} padding={6} title="Dados Acadêmicos">
          <Container.Flex variant="col" style={{ gap: 'var(--s-spacing-6)' }}>
            <Input
              label="Número de matrícula"
              size="compact"
              type="text"
              defaultValue={initial.registrationNumber}
              disabled
              helperText="Esta informação é controlada pela administração e não pode ser editada."
            />
            <Input
              label="Turma"
              size="compact"
              type="text"
              defaultValue={initial.className}
              disabled
              helperText="Esta informação é controlada pela administração e não pode ser editada."
            />
            <Input
              label="Ano"
              size="compact"
              type="text"
              defaultValue={initial.gradeLevel}
              disabled
              helperText="Esta informação é controlada pela administração e não pode ser editada."
            />
          </Container.Flex>
        </Box>

        <Box surface="transparent" border={1} padding={6} title="Dados de Endereço">
          <Container.Grid columns={2} style={{ gap: 'var(--s-spacing-6)', width: '100%' }}>
            <Input
              label="Cidade"
              size="compact"
              type="text"
              defaultValue={initial.city}
              disabled
              helperText="Esta informação é controlada pela administração e não pode ser editada."
            />
            <Input
              label="Estado"
              size="compact"
              type="text"
              defaultValue={initial.state}
              disabled
              helperText="Esta informação é controlada pela administração e não pode ser editada."
            />
            <Input
              label="Rua"
              size="compact"
              type="text"
              defaultValue={initial.street}
              disabled
              helperText="Esta informação é controlada pela administração e não pode ser editada."
            />
            <Input
              label="Bairro"
              size="compact"
              type="text"
              defaultValue={initial.neighborhood}
              disabled
              helperText="Esta informação é controlada pela administração e não pode ser editada."
            />
            <Input
              label="Número"
              size="compact"
              type="text"
              defaultValue={initial.number}
              disabled
              helperText="Esta informação é controlada pela administração e não pode ser editada."
            />
          </Container.Grid>
        </Box>

        <Container.Flex variant="row" style={{ justifyContent: 'flex-start' }}>
          <SaveButton />
        </Container.Flex>
      </Container.Flex>
    </Form>
  )
}
