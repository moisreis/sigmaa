import Container from '@@/components/sections/container'
import { Metadata } from 'next'
import Button from '@@/components/modules/button'
import {
  BookEditFreeIcons,
  Brain01FreeIcons,
  Calendar,
  LibraryBigIcon,
} from '@hugeicons/core-free-icons'
import StatCard from '@@/components/modules/stat-card'
import { ChartArea, ChartBar } from '@@/components/modules/chart'
import Heading from '@@/components/modules/heading'
import ListCard from '@@/components/modules/list-card'
import Link from 'next/link'
import { requireStudent } from '@@/domains/identity/application/auth-action'
import configPromise from '@payload-config'
import { getPayload } from 'payload'
import { calculateCrm } from '@@/domains/diary/application/calculate-class-crm-use-case'
import { getAverageAttendance } from '@@/domains/diary/application/get-attendance-summary-use-case'
import type { SchoolClass, User } from '@@/payload-types'
import { resolveCurrentSchoolClassId } from '@@/domains/governance/infrastructure/enrollment-repository'
import { getStudentSubjectSummaries } from '@@/domains/diary/application/get-student-subject-summaries-use-case'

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
    fallbackSchoolClass: student.schoolClass,
  })

  const today = new Date().toISOString().slice(0, 10)

  const [attendance, crmResult, assignments] = await Promise.all([
    getAverageAttendance(payload, String(student.id)),
    schoolClassId ? calculateCrm(payload, String(schoolClassId)) : Promise.resolve(null),
    schoolClassId
      ? payload.find({
          collection: 'teaching-assignments',
          where: { schoolClass: { equals: schoolClassId } },
          depth: 0,
          pagination: false,
          overrideAccess: true,
        })
      : Promise.resolve({ docs: [] }),
  ])

  const assignmentIds = assignments.docs.map((a) => a.id)
  const upcomingAssessments = assignmentIds.length
    ? await payload.find({
        collection: 'assessments',
        where: {
          and: [
            { teachingAssignment: { in: assignmentIds } },
            { appliedOn: { greater_than_equal: today } },
          ],
        },
        depth: 0,
        pagination: false,
        overrideAccess: true,
      })
    : { docs: [], totalDocs: 0 }

  const studentCr =
    crmResult?.students.find((s) => String(s.student) === String(student.id))?.cr ?? null
  const upcomingCount = upcomingAssessments.totalDocs ?? upcomingAssessments.docs.length

  const averageByTerm = [
    { label: '1º bim', value: 6.8 },
    { label: '2º bim', value: 7.1 },
    { label: '3º bim', value: 7.4 },
  ]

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
          }}
        >
          <Container.Flex
            variant="col"
            style={{
              gap: 'var(--s-spacing-4)',
              padding: '0',
              width: '100%',
            }}
          >
            <ListCard title="Próximas avaliações" icon={<Button.Icon icon={BookEditFreeIcons} />}>
              <ListCard.Item
                leading={<ListCard.Date day="12" month="mar" />}
                title="Prova Bimestral"
                description="Matemática"
                trailing={<ListCard.Badge highlight>Prova</ListCard.Badge>}
              />
              <ListCard.Item
                leading={<ListCard.Date day="15" month="mar" />}
                title="Seminário II"
                description="História"
                trailing={<ListCard.Badge>Trabalho</ListCard.Badge>}
              />
            </ListCard>
            <ListCard
              title="Materiais novos"
              icon={<Button.Icon icon={LibraryBigIcon} />}
              emptyLabel="Nenhum material novo."
            >
              <ListCard.Item
                leading={<ListCard.Badge highlight>PDF</ListCard.Badge>}
                title="Lista de exercícios 4"
                description="Matemática · Hoje"
              />
              <ListCard.Item
                leading={<ListCard.Badge>Vídeo</ListCard.Badge>}
                title="Revolução Industrial: resumo"
                description="História · Há 2 dias"
              />
              <ListCard.Item
                leading={<ListCard.Badge>PDF</ListCard.Badge>}
                title="Roteiro de leitura"
                description="Língua Portuguesa · Há 4 dias"
              />
            </ListCard>
          </Container.Flex>
          <Container.Flex
            variant="col"
            style={{
              gap: 'var(--s-spacing-4)',
              padding: '0',
              width: '100%',
            }}
          >
            <ListCard title="Avisos recentes" emptyLabel="Nenhum aviso recente.">
              <ListCard.Item
                leading={<ListCard.Date day="15" month="mar" />}
                title="Reunião de pais e mestres"
                description="Evento obrigatório."
                trailing={<ListCard.Badge highlight>Novo</ListCard.Badge>}
              />
            </ListCard>
            <ListCard title="Eventos" icon={<Button.Icon icon={Calendar} />}>
              <ListCard.Item
                leading={<ListCard.Date day="08" month="mar" />}
                title="Feira de Ciências"
                description="Toda a escola"
                trailing={<ListCard.Badge highlight>Em 3 dias</ListCard.Badge>}
              />
              <ListCard.Item
                leading={<ListCard.Date day="22" month="mar" />}
                title="Gincana esportiva"
                description="Turma 2º A"
              />
              <ListCard.Item
                leading={<ListCard.Date day="05" month="abr" />}
                title="Sarau literário"
                description="Toda a escola"
              />
            </ListCard>
          </Container.Flex>
        </Container.Flex>
      </Container.Flex>
    </>
  )
}
