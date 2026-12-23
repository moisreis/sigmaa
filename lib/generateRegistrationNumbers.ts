import { randomInt } from 'node:crypto'
import { APIError, type CollectionSlug, type Field, type PayloadRequest } from 'payload'

const CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'

const userPrefixes: Record<string, string> = {
  administrator: 'ADM',
  teacher: 'TCH',
  student: 'STD',
  guardian: 'GRD',
}

const prefixes = {
  subjects: 'DSC',
  'school-classes': 'CLS',
  'teaching-assignments': 'ASG',
  assessments: 'ASM',
  exams: 'EXM',
  questions: 'QST',
}

type NumberedCollection = keyof typeof prefixes | 'users'

async function generate(req: PayloadRequest, collection: CollectionSlug, prefix: string) {
  const base = `${prefix}${new Date().getFullYear()}`

  const { docs } = await req.payload.find({
    collection,
    where: { registrationNumber: { like: base } },
    sort: '-registrationNumber',
    limit: 1,
    depth: 0,
    req,
  })

  const last = (docs[0] as { registrationNumber?: string } | undefined)?.registrationNumber
  const next = (Number(last?.slice(base.length, base.length + 4)) || 0) + 1
  if (next > 9999) throw new APIError(`Limite de registros atingido para ${base}.`, 400)

  const suffix = Array.from({ length: 4 }, () => CHARS[randomInt(CHARS.length)]).join('')
  return `${base}${String(next).padStart(4, '0')}${suffix}`
}

export const registrationNumberField = (collection: NumberedCollection): Field => ({
  name: 'registrationNumber',
  label: 'Número de matrícula',
  type: 'text',
  unique: true,
  admin: {
    readOnly: true,
    position: 'sidebar',
    placeholder: 'Gerado automaticamente',
    description: 'Gerado automaticamente ao salvar o registro.',
  },
  hooks: {
    beforeValidate: [
      async ({ originalDoc, siblingData, req }) => {
        // Once set, it never changes
        if (originalDoc?.registrationNumber) return originalDoc.registrationNumber

        const prefix =
          collection === 'users'
            ? userPrefixes[siblingData?.role ?? originalDoc?.role]
            : prefixes[collection]

        return prefix ? generate(req, collection, prefix) : undefined
      },
    ],
  },
})
