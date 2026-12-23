import type { Access, CollectionConfig } from 'payload'
import { registrationNumberField } from '../lib/generateRegistrationNumbers'

type AuthUser = {
  id: string | number
  role?: string
}

const getRole = (user: unknown): string | undefined => {
  if (user && typeof user === 'object' && 'role' in user) {
    const role = (user as { role?: unknown }).role
    return typeof role === 'string' ? role : undefined
  }
  return undefined
}

export const isAdmin: Access = ({ req: { user } }) => getRole(user) === 'administrator'

const requiredForStudent =
  (message: string) =>
  (value: unknown, { siblingData }: { siblingData?: { role?: string } }) =>
    siblingData?.role === 'student' && !value ? message : true

export const Users: CollectionConfig = {
  slug: 'users',
  labels: { singular: 'Usuário', plural: 'Usuários' },
  admin: { useAsTitle: 'name', defaultColumns: ['name', 'role', 'registrationNumber'] },
  auth: true,
  access: {
    admin: ({ req: { user } }) => getRole(user) === 'administrator',
    create: isAdmin,
    read: ({ req: { user } }) => {
      if (!user) return false
      if (getRole(user) === 'administrator') return true
      return { id: { equals: (user as AuthUser).id } }
    },
    update: isAdmin,
    delete: isAdmin,
  },
  fields: [
    {
      name: 'name',
      label: 'Nome',
      type: 'text',
      required: true,
      admin: { placeholder: 'Nome completo', description: 'Nome completo do usuário.' },
    },
    registrationNumberField('users'),
    {
      name: 'avatar',
      label: 'Foto de perfil',
      type: 'upload',
      relationTo: 'media',
      admin: { description: 'Imagem usada no perfil e no painel.' },
    },
    {
      name: 'cpf',
      label: 'CPF',
      type: 'text',
      unique: true,
      admin: {
        placeholder: '000.000.000-00',
        description: 'Informe o CPF apenas com números ou no formato padrão.',
      },
    },
    {
      name: 'role',
      label: 'Perfil',
      type: 'select',
      required: true,
      saveToJWT: true,
      options: [
        { label: 'Administrador', value: 'administrator' },
        { label: 'Professor', value: 'teacher' },
        { label: 'Aluno', value: 'student' },
        { label: 'Responsável', value: 'guardian' },
      ],
      admin: { description: 'Define o tipo de acesso do usuário no sistema.' },
    },
    {
      type: 'collapsible',
      label: 'Dados do aluno',
      admin: { condition: (data) => data?.role === 'student' },
      fields: [
        {
          name: 'birthDate',
          label: 'Data de nascimento',
          type: 'date',
          validate: requiredForStudent('A data de nascimento é obrigatória para alunos.'),
          admin: { description: 'Data de nascimento do aluno.' },
        },
        {
          name: 'socialName',
          label: 'Nome social',
          type: 'text',
          admin: { placeholder: 'Nome social (opcional)', description: 'Nome social, se houver.' },
        },
        {
          name: 'raceColor',
          label: 'Raça/cor',
          type: 'select',
          defaultValue: 'nao_declarada',
          options: [
            { label: 'Branca', value: 'branca' },
            { label: 'Preta', value: 'preta' },
            { label: 'Parda', value: 'parda' },
            { label: 'Amarela', value: 'amarela' },
            { label: 'Indígena', value: 'indigena' },
            { label: 'Não declarada', value: 'nao_declarada' },
          ],
          admin: { description: 'Autodeclaração de raça/cor.' },
        },
        {
          name: 'guardians',
          label: 'Responsáveis',
          type: 'relationship',
          relationTo: 'users',
          hasMany: true,
          filterOptions: { role: { equals: 'guardian' } },
          admin: { description: 'Responsáveis vinculados ao aluno.' },
        },
        {
          name: 'schoolClass',
          label: 'Turma',
          type: 'relationship',
          relationTo: 'school-classes',
          admin: { description: 'Turma atual do aluno.' },
        },
      ],
    },
    {
      type: 'collapsible',
      label: 'Endereço',
      fields: [
        {
          name: 'city',
          label: 'Cidade',
          type: 'text',
          admin: { placeholder: 'Ex.: São Paulo' },
        },
        {
          name: 'state',
          label: 'Estado',
          type: 'text',
          admin: { placeholder: 'UF', description: 'Sigla do estado (UF).' },
        },
        {
          name: 'street',
          label: 'Rua',
          type: 'text',
          admin: { placeholder: 'Nome da rua' },
        },
        {
          name: 'neighborhood',
          label: 'Bairro',
          type: 'text',
          admin: { placeholder: 'Nome do bairro' },
        },
        {
          name: 'number',
          label: 'Número',
          type: 'text',
          admin: { placeholder: 'Ex.: 123' },
        },
      ],
    },
    {
      name: 'phone',
      label: 'Telefone',
      type: 'text',
      admin: { placeholder: '(00) 00000-0000', description: 'Telefone para contato.' },
    },
  ],
}
