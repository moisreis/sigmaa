'use client'

import { useActionState } from 'react'
import { useFormStatus } from 'react-dom'
import Button from '@@/components/modules/button'
import Form from '@@/components/modules/form'
import Input from '@@/components/modules/input'
import Container from '@@/components/sections/container'
import { sendGuardianMessageAction, type MessageState } from '@@/domains/communication/application/send-guardian-message-action'

function Submit() {
  const { pending } = useFormStatus()
  return <Button type="submit" label="Enviar mensagem" variant="primary" loading={pending} />
}

export default function MessageForm({ teachers }: { teachers: { id: string; name: string }[] }) {
  const [state, action] = useActionState(sendGuardianMessageAction, {} as MessageState)
  return (
    <Form action={action}>
      <Container.Flex variant="col" gap={4}>
        {state.error && <p role="alert" style={{ color: 'var(--s-color-danger-700)' }}>{state.error}</p>}
        {state.ok && <p style={{ color: 'var(--s-color-success-700)' }}>Mensagem enviada.</p>}
        <label style={{ display: 'grid', gap: 6 }}>
          <span>Professor</span>
          <select name="to" defaultValue={state.values?.to || ''} required style={{ padding: 10, borderRadius: 8, border: '1px solid #ccc' }}>
            <option value="">Selecione</option>
            {teachers.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
          </select>
        </label>
        <Input label="Assunto" name="subject" placeholder="Assunto" defaultValue={state.values?.subject} required />
        <label style={{ display: 'grid', gap: 6 }}>
          <span>Mensagem</span>
          <textarea name="body" defaultValue={state.values?.body} required rows={4} style={{ padding: 10, borderRadius: 8, border: '1px solid #ccc' }} />
        </label>
        <Submit />
      </Container.Flex>
    </Form>
  )
}
