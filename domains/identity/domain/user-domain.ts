export type Role = 'administrator' | 'teacher' | 'student' | 'guardian'

export type User = {
  id: string
  name: string
  role: Role
  avatarUrl: string | null
}
