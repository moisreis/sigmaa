import { randomInt } from 'node:crypto'
import { APIError, type CollectionSlug, type Field, type PayloadRequest } from 'payload'
import {
  REGISTRATION_CHARS,
  REGISTRATION_SEQUENCE_LIMIT,
  formatRegistrationNumber,
  nextRegistrationSequence,
  registrationBase,
} from '../domain/registration-number-domain'

export type RegistrationPrefixContext = {
  siblingData?: Record<string, unknown> | null
  originalDoc?: Record<string, unknown> | null
}

export type RegistrationPrefix = string | ((context: RegistrationPrefixContext) => string | undefined)

async function generate(
  collection: CollectionSlug,
  prefix: string,
  req: PayloadRequest,
) {
  const base = registrationBase(prefix, new Date().getFullYear())

  const { docs } = await req.payload.find({
    collection,
    where: { registrationNumber: { like: base } },
    sort: '-registrationNumber',
    limit: 1,
    depth: 0,
    req,
  })

  const last = (docs[0] as { registrationNumber?: string } | undefined)?.registrationNumber
  const next = nextRegistrationSequence(last, base)
  if (next > REGISTRATION_SEQUENCE_LIMIT) {
    throw new APIError(`Limite de registros atingido para ${base}.`, 400)
  }

  const suffix = Array.from({ length: 4 }, () => REGISTRATION_CHARS[randomInt(REGISTRATION_CHARS.length)]).join('')
  return formatRegistrationNumber(base, next, suffix)
}

/**
 * @summary
 * Builds the read-only Payload field that issues unique registration numbers.
 *
 * @param args - Collection slug and prefix (literal or role-dependent resolver).
 * @returns The Payload text field definition.
 *
 * @example
 * ```ts
 * registrationNumberField({ collection: 'subjects', prefix: 'DSC' })
 * ```
 */
export function registrationNumberField(args: {
  collection: CollectionSlug
  prefix: RegistrationPrefix
}): Field {
  const { collection, prefix: prefixSource } = args

  return {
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
            typeof prefixSource === 'function'
              ? prefixSource({ siblingData, originalDoc })
              : prefixSource

          return prefix ? generate(collection, prefix, req) : undefined
        },
      ],
    },
  }
}
