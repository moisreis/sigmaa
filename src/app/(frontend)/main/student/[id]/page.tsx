import type { Metadata } from 'next'
import Heading from '@@/components/modules/heading'
import { getCurrentUser, requireStudent } from '@@/domains/identity/application/auth-actions'
import { notFound, redirect } from 'next/navigation'
import configPromise from '@payload-config'
import { getPayload } from 'payload'
import type { Media, SchoolClass, User } from '@@/payload-types'
import { resolveCurrentSchoolClassId } from '@@/domains/governance/infrastructure/enrollment-repository'
import StudentProfileForm from './student-profile-form'

type PageProps = { params: Promise<{ id: string }> }

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params
  const user = await getCurrentUser()
  if (!user || String(user.id) !== id) return { title: 'Perfil do aluno' }
  return { title: user.name || 'Perfil do aluno' }
}

function formatDate(value?: string | null) {
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return new Intl.DateTimeFormat('pt-BR').format(date)
}

function formatRaceColor(value?: string | null) {
  const labels: Record<string, string> = {
    branca: 'Branca',
    preta: 'Preta',
    parda: 'Parda',
    amarela: 'Amarela',
    indigena: 'Indígena',
    nao_declarada: 'Não declarada',
  }
  return value ? labels[value] || value : ''
}

function formatGradeLevel(value?: string | null) {
  if (!value) return ''
  const [stage, number] = value.split('_')
  if (!stage || !number) return value
  return stage === 'em' ? `${number}ª série` : `${number}º ano`
}

export default async function MainStudentIdPage({ params }: PageProps) {
  const { id } = await params
  const sessionUser = await requireStudent()
  if (String(sessionUser.id) !== id) redirect(`/main/student/${sessionUser.id}`)

  const payload = await getPayload({ config: configPromise })
  const user = (await payload.findByID({
    collection: 'users',
    id,
    depth: 1,
    overrideAccess: true,
  })) as User

  if (!user || user.role !== 'student') notFound()

  const avatar = user.avatar && typeof user.avatar === 'object' ? (user.avatar as Media) : null
  const guardians = Array.isArray(user.guardians)
    ? user.guardians
        .map((g) => (typeof g === 'object' && g ? (g as User).name : ''))
        .filter(Boolean)
        .join(', ')
    : ''
  let schoolClass =
    user.schoolClass && typeof user.schoolClass === 'object' ? (user.schoolClass as SchoolClass) : null
  if (!schoolClass) {
    const classId = await resolveCurrentSchoolClassId({
      payload,
      studentId: String(user.id),
      fallbackSchoolClass: user.schoolClass,
    })
    if (classId) {
      schoolClass = (await payload.findByID({
        collection: 'school-classes',
        id: classId,
        depth: 0,
        overrideAccess: true,
      }).catch(() => null)) as SchoolClass | null
    }
  }
  const className = schoolClass?.name || ''
  const gradeLevel = formatGradeLevel(schoolClass?.gradeLevel)

  return (
    <>
      <Heading
        as="h1"
        size="h3"
        font="display"
        weight="medium"
        label="Editar Perfil"
        style={{
          marginBottom: 'var(--s-spacing-4)',
          paddingLeft: 'var(--s-spacing-2)',
        }}
      />
      <StudentProfileForm
        studentId={String(user.id)}
        initial={{
          name: user.name || '',
          cpf: user.cpf || '',
          birthDate: formatDate(user.birthDate),
          raceColor: formatRaceColor(user.raceColor),
          guardian: guardians,
          phone: user.phone || '',
          email: user.email || '',
          registrationNumber: user.registrationNumber || '',
          className,
          gradeLevel,
          city: user.city || '',
          state: user.state || '',
          street: user.street || '',
          neighborhood: user.neighborhood || '',
          number: user.number || '',
          avatarUrl: avatar?.url || null,
        }}
      />
    </>
  )
}
