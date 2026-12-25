// Access role recognized across identity and UI layers.
export type Role = 'administrator' | 'teacher' | 'student' | 'guardian'

// Authenticated user profile exposed to application code.
export type User = {
  id: string
  name: string
  role: Role
  avatarUrl: string | null
}
