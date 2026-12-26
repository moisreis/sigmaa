import type { CollectionConfig, Where } from 'payload'
import { resolveUserRegistrationPrefix } from '@@/domains/identity/infrastructure/registration-number-prefix-adapter'
import { registrationNumberField } from '@@/domains/shared/infrastructure/registration-number-field-adapter'
import { getUser, isAdmin } from '@@/domains/shared/authorization/access-policy'

const requiredForStudent =
  (message: string) =>
  (value: unknown, { siblingData }: { siblingData?: { role?: string } }) =>
    siblingData?.role === 'student' && !value ? message : true

export { isAdmin } from '@@/domains/shared/authorization/access-policy'

export const Users: CollectionConfig = {
  slug: 'users',
  labels: { singular: 'Usuário', plural: 'Usuários' },
  admin: { hideAPIURL: true, useAsTitle: 'name', defaultColumns: ['name', 'email', 'role', 'active', 'registrationNumber'] },
  auth: {
    lockTime: 10 * 60 * 1000,
    maxLoginAttempts: 5,
  },
  access: {
    admin: ({ req: { user } }) => {
      const u = getUser(user)
      if (!u || u.active === false) return false
      return u.role === 'administrator' || u.role === 'teacher'
    },
    create: isAdmin,
    read: ({ req: { user } }) => {
      const u = getUser(user)
      if (!u) return false
      if (u.role === 'administrator' || u.role === 'teacher') return true
      if (u.role === 'guardian') {
        const where: Where = {
          or: [
            { id: { equals: u.id } },
            { and: [{ role: { equals: 'student' } }, { guardians: { equals: u.id } }] },
          ],
        }
        return where
      }
      const where: Where = { id: { equals: u.id } }
      return where
    },
    update: ({ req: { user } }) => {
      const u = getUser(user)
      if (!u) return false
      if (u.role === 'administrator') return true
      // Student/guardian profile updates are handled by controlled server actions.
      return false
    },
    delete: isAdmin,
  },
  hooks: {
    beforeLogin: [
      async ({ user }) => {
        if ((user as { active?: boolean | null })?.active === false) {
          throw new Error('Sua conta está desativada. Procure a coordenação.')
        }
      },
    ],
  },
  fields: [
    {
      name: 'name',
      label: 'Nome',
      type: 'text',
      required: true,
      admin: { placeholder: 'Nome completo', description: 'Nome completo do usuário.' },
    },
    registrationNumberField({ collection: 'users', prefix: resolveUserRegistrationPrefix }),
    {
      name: 'active',
      label: 'Conta ativa',
      type: 'checkbox',
      defaultValue: true,
      index: true,
      admin: {
        description: 'Desative para bloquear o acesso sem excluir a conta.',
        position: 'sidebar',
      },
    },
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
          admin: { placeholder: 'Nome social, se houver', description: 'Nome social, se houver.' },
        },
        {
          name: 'raceColor',
          label: 'Raça ou cor',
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
          admin: { description: 'Autodeclaração de raça ou cor.' },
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
          label: 'Turma atual',
          type: 'relationship',
          relationTo: 'school-classes',
          admin: { description: 'Turma atual do aluno, sincronizada pela matrícula ativa. O histórico fica em Matrículas.' },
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
          admin: { placeholder: 'UF', description: 'Sigla da Unidade Federativa.' },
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
