import type { Role } from '@@/domains/identity/domain/user-domain'

export type AppRole = Role

export type AppUser = {
  id: number | string
  role?: AppRole | string | null
  active?: boolean | null
}
