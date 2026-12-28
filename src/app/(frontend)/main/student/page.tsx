import Container from '@@/components/sections/container'
import { Metadata } from 'next'
import Button from '@@/components/modules/button'
import {
  BookEditFreeIcons,
  Brain01FreeIcons,
  Calendar,
} from '@hugeicons/core-free-icons'
import StatCard from '@@/components/modules/stat-card'
import { ChartArea, ChartBar } from '@@/components/modules/chart'
import Heading from '@@/components/modules/heading'
import ListCard from '@@/components/modules/list-card'
import { requireStudent } from '@@/domains/identity/application/auth-action'
import configPromise from '@payload-config'
import { getPayload } from 'payload'
import { calculateCrm } from '@@/domains/diary/application/calculate-class-crm-use-case'
import { getAverageAttendance } from '@@/domains/diary/application/get-attendance-summary-use-case'
import type { User } from '@@/payload-types'
import { resolveCurrentSchoolClassId } from '@@/domains/governance/infrastructure/enrollment-repository'

export const metadata: Metadata = {
  title: 'Meu Painel',
}

function formatPercent(value: number | null) {
  if (value === null) return '—'
  return `${value.toLocaleString('pt-BR', { maximumFractionDigits: 1 })}%`
}

function formatCr(value: number | null) {
  if (value === null) return '—'
  return value.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })
}

function formatDateParts(value?: string | null) {
  if (!value) return null
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return null
  return {
    day: d.toLocaleDateString('pt-BR', { day: '2-digit' }),
    month: d.toLocaleDateString('pt-BR', { month: 'short' }).replace('.', ''),
    ts: d.getTime(),
  }
}

function birthDateThisYear(value?: string | null) {
  if (!value) return null
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return null
  const now = new Date()
  return new Date(now.getFullYear(), d.getMonth(), d.getDate())
}

export default async function MainStudentPage() {
  const user = await requireStudent()
  const payload = await getPayload({ config: configPromise })

  const student = (await payload.findByID({
    collection: 'users',
    id: String(user.id),
    depth: 1,
    overrideAccess: true,
  })) as User

  const schoolClassId = await resolveCurrentSchoolClassId({
    payload,
    studentId: String(student.id),
  })

  const today = new Date().toISOString().slice(0, 10)

  const [attendance, crmResult, assignments, announcementsRes, enrollmentsRes] = await Promise.all([
    getAverageAttendance(payload, String(student.id)),
    schoolClassId ? calculateCrm(payload, String(schoolClassId)) : Promise.resolve(null),
    schoolClassId
      ? payload.find({
          collection: 'teaching-assignments',
          where: { schoolClass: { equals: schoolClassId } },
          depth: 1,
          pagination: false,
          overrideAccess: true,
        })
      : Promise.resolve({ docs: [] as Array<Record<string, unknown>> }),
    schoolClassId
      ? payload.find({
          collection: 'announcements',
          where: { class: { equals: schoolClassId } },
          sort: '-publishedAt',
          depth: 1,
          limit: 5,
          overrideAccess: true,
        })
      : Promise.resolve({ docs: [] as Array<Record<string, unknown>> }),
    schoolClassId
      ? payload.find({
          collection: 'enrollments',
          where: { and: [{ schoolClass: { equals: schoolClassId } }, { status: { equals: 'enrolled' } }] },
          depth: 1,
          pagination: false,
          overrideAccess: true,
        })
      : Promise.resolve({ docs: [] as Array<Record<string, unknown>> }),
  ])

  const assignmentIds = (assignments.docs as Array<{ id: string | number }>).map((a) => String(a.id))
  const subjectNameByAssignment = new Map<string, string>()
  for (const a of assignments.docs as Array<{ id: string | number; subject?: { name?: string | null } | string | number | null }>) {
    const subject = a.subject && typeof a.subject === 'object' ? a.subject : null
    subjectNameByAssignment.set(String(a.id), subject?.name || 'Disciplina')
  }

  const upcomingAssessments = assignmentIds.length
    ? await payload.find({
        collection: 'assessments',
        where: {
          and: [
            { teachingAssignment: { in: assignmentIds } },
            { appliedOn: { greater_than_equal: today } },
          ],
        },
        sort: 'appliedOn',
        depth: 0,
        limit: 5,
        overrideAccess: true,
      })
    : { docs: [] as Array<Record<string, unknown>>, totalDocs: 0 }

  const studentCr =
    crmResult?.students.find((s) => String(s.student) === String(student.id))?.cr ?? null
  const upcomingCount = upcomingAssessments.totalDocs ?? upcomingAssessments.docs.length

  const averageByTerm = [
    { label: '1º bim', value: 6.8 },
    { label: '2º bim', value: 7.1 },
    { label: '3º bim', value: 7.4 },
  ]

  const classmates: Array<{ id: string; name: string; birthDate?: string | null }> = []
  for (const e of enrollmentsRes.docs as Array<{ student?: { id?: string | number; name?: string | null; birthDate?: string | null } | string | number | null }>) {
    const s = e.student && typeof e.student === 'object' ? e.student : null
    if (!s?.id) continue
    classmates.push({ id: String(s.id), name: s.name || 'Aluno', birthDate: s.birthDate })
  }

  const now = new Date()
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const birthdays = classmates
    .map((c) => {
      const thisYear = birthDateThisYear(c.birthDate)
      const parts = formatDateParts(c.birthDate)
      if (!thisYear || !parts) return null
      const upcoming = thisYear >= startOfToday ? thisYear : new Date(now.getFullYear() + 1, thisYear.getMonth(), thisYear.getDate())
      return { ...c, day: parts.day, month: parts.month, upcomingTs: upcoming.getTime() }
    })
    .filter((v): v is NonNullable<typeof v> => !!v)
    .sort((a, b) => a.upcomingTs - b.upcomingTs)
    .slice(0, 5)

  return (
    <>
      <Container.Flex
        variant="row"
        style={{
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          gap: 'var(--s-spacing-4)',
        }}
      >
        <Heading
          as="h1"
          size="h3"
          font="display"
          weight="medium"
          label={`Olá, ${user.name?.split(' ')[0] || 'Aluno'}. Como você está?`}
          style={{
            marginBottom: 'var(--s-spacing-4)',
            paddingLeft: 'var(--s-spacing-2)',
          }}
        />
      </Container.Flex>
      <Container.Flex
        variant="row"
        style={{
          gap: 'var(--s-spacing-4)',
          padding: '0',
          paddingLeft: 'var(--s-spacing-4)',
          width: '100%',
          flexWrap: 'wrap',
        }}
      >
        <StatCard
          label="CRM"
          value={formatCr(studentCr)}
          tone="primary"
          icon={<Button.Icon icon={Brain01FreeIcons} />}
          chart={<ChartArea data={averageByTerm} referenceValue={6} showTooltip />}
        />
        <StatCard
          label="Frequência Geral"
          value={formatPercent(attendance.percentage)}
          tone="accent"
          icon={<Button.Icon icon={Brain01FreeIcons} />}
          chart={<ChartBar data={averageByTerm} referenceValue={6} showTooltip />}
        />
        <StatCard
          label="Próximas Avaliações"
          value={String(upcomingCount)}
          tone="accent"
          icon={<Button.Icon icon={Brain01FreeIcons} />}
        />
      </Container.Flex>

      <Container.Flex
        variant="col"
        style={{
          gap: 'var(--s-spacing-4)',
          width: '100%',
        }}
      >
        <Heading
          as="h1"
          size="h3"
          font="display"
          weight="medium"
          label="Quadro de Avisos"
          style={{
            marginTop: 'var(--s-spacing-8)',
            marginBottom: 'var(--s-spacing-2)',
            paddingLeft: 'var(--s-spacing-2)',
          }}
        />
        <Container.Flex
          variant="row"
          style={{
            gap: 'var(--s-spacing-4)',
            padding: '0',
            paddingLeft: 'var(--s-spacing-4)',
            width: '100%',
            flexWrap: 'wrap',
            alignItems: 'flex-start',
          }}
        >
          <Container.Flex
            variant="col"
            style={{
              gap: 'var(--s-spacing-4)',
              padding: '0',
              width: 'min(100%, 560px)',
              flex: '1 1 320px',
            }}
          >
            <ListCard title="Próximas avaliações" icon={<Button.Icon icon={BookEditFreeIcons} />} emptyLabel="Nenhuma avaliação próxima.">
              {(upcomingAssessments.docs as Array<{ id: string | number; appliedOn?: string | null; teachingAssignment?: string | number | null; title?: string | null }>).map((a) => {
                const date = formatDateParts(a.appliedOn)
                const subjectName = subjectNameByAssignment.get(String(a.teachingAssignment)) || 'Disciplina'
                return (
                  <ListCard.Item
                    key={String(a.id)}
                    leading={date ? <ListCard.Date day={date.day} month={date.month} /> : undefined}
                    title={a.title || 'Avaliação'}
                    description={subjectName}
                    trailing={<ListCard.Badge highlight>Avaliação</ListCard.Badge>}
                  />
                )
              })}
            </ListCard>
            <ListCard title="Aniversariantes da turma" icon={<Button.Icon icon={Calendar} />} emptyLabel="Nenhum aniversariante encontrado.">
              {birthdays.map((b) => (
                <ListCard.Item
                  key={b.id}
                  leading={<ListCard.Date day={b.day} month={b.month} />}
                  title={b.name}
                  description={b.id === String(student.id) ? 'Você' : 'Colega de turma'}
                />
              ))}
            </ListCard>
          </Container.Flex>
          <Container.Flex
            variant="col"
            style={{
              gap: 'var(--s-spacing-4)',
              padding: '0',
              width: 'min(100%, 560px)',
              flex: '1 1 320px',
            }}
          >
            <ListCard title="Avisos recentes" emptyLabel="Nenhum aviso recente.">
              {(announcementsRes.docs as Array<{ id: string | number; publishedAt?: string | null; title?: string | null; message?: string | null; author?: { name?: string | null } | string | number | null }>).map((a) => {
                const date = formatDateParts(a.publishedAt)
                const authorName = a.author && typeof a.author === 'object' ? a.author.name : undefined
                return (
                  <ListCard.Item
                    key={String(a.id)}
                    leading={date ? <ListCard.Date day={date.day} month={date.month} /> : undefined}
                    title={a.title || 'Comunicado'}
                    description={a.message || ''}
                    trailing={authorName ? <ListCard.Badge>{authorName}</ListCard.Badge> : undefined}
                  />
                )
              })}
            </ListCard>
          </Container.Flex>
        </Container.Flex>
      </Container.Flex>
    </>
  )
}
