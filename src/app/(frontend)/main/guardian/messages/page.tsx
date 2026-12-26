import configPromise from '@payload-config'
import { getPayload } from 'payload'
import { redirect } from 'next/navigation'
import Heading from '@@/components/modules/heading'
import Container from '@@/components/sections/container'
import Box from '@@/components/sections/box'
import { requirePortalUser } from '@@/domains/identity/application/auth-action'
import { relId } from '@@/domains/shared/kernel/relation-id-kernel'
import MessageForm from './message-form'

export default async function GuardianMessagesPage() {
  const user = await requirePortalUser()
  if (user.role !== 'guardian') redirect('/main/student')
  const payload = await getPayload({ config: configPromise })

  const messages = await payload.find({
    collection: 'messages',
    where: { or: [{ from: { equals: String(user.id) } }, { to: { equals: String(user.id) } }] },
    sort: '-createdAt',
    depth: 1,
    limit: 50,
    overrideAccess: true,
  })

  const students = await payload.find({
    collection: 'users',
    where: { and: [{ role: { equals: 'student' } }, { guardians: { equals: String(user.id) } }] },
    limit: 100,
    depth: 0,
    overrideAccess: true,
  })
  const teacherMap = new Map<string, string>()
  for (const s of students.docs as any[]) {
    const enrollments = await payload.find({ collection: 'enrollments', where: { and: [{ student: { equals: s.id } }, { status: { equals: 'enrolled' } }] }, limit: 1, depth: 0, overrideAccess: true })
    const classId = relId((enrollments.docs[0] as any)?.schoolClass) || relId((s as any).schoolClass)
    if (!classId) continue
    const assignments = await payload.find({ collection: 'teaching-assignments', where: { schoolClass: { equals: classId } }, depth: 1, limit: 100, overrideAccess: true })
    for (const a of assignments.docs as any[]) {
      const t = a.teacher && typeof a.teacher === 'object' ? a.teacher : null
      if (t?.id) teacherMap.set(String(t.id), t.name || 'Professor')
    }
  }
  const teachers = [...teacherMap.entries()].map(([id, name]) => ({ id, name }))

  return (
    <Container.Flex variant="col" style={{ gap: 'var(--s-spacing-4)', paddingLeft: 'var(--s-spacing-6)' }}>
      <Heading as="h1" size="h3" font="display" weight="medium" label="Mensagens" />
      <Box padding={16}>
        <Heading as="h2" size="h4" font="display" weight="medium" label="Enviar mensagem para professor" />
        <div style={{ marginTop: 12 }}>
          <MessageForm teachers={teachers} />
        </div>
      </Box>

      <div style={{ display: 'grid', gap: 12 }}>
        {messages.docs.length === 0 ? <p style={{ color: 'var(--s-color-text-muted)' }}>Nenhuma mensagem.</p> : messages.docs.map((m: any) => (
          <Box key={String(m.id)} padding={16}>
            <strong>{m.subject}</strong>
            <div style={{ color: 'var(--s-color-text-muted)', fontSize: 13 }}>
              De: {m.from?.name || '—'} · Para: {m.to?.name || '—'} · {m.createdAt ? new Date(m.createdAt).toLocaleString('pt-BR') : ''}
            </div>
            <p style={{ whiteSpace: 'pre-wrap', marginBottom: 0 }}>{m.body}</p>
          </Box>
        ))}
      </div>
    </Container.Flex>
  )
}
