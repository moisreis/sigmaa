'use server'

import { redirect } from 'next/navigation'
import {
  assertActiveUser,
  authenticateByEmail,
  clearSessionCookie,
  createAvatarMedia,
  findAccountByRegistrationNumber,
  getCurrentUser as getCurrentUserSession,
  setSessionCookie,
  updateUserProfile,
} from '../infrastructure/payload-auth-adapter'

export type SignInState = {
  errors?: {
    registrationNumber?: string
    password?: string
    form?: string
  }
  values?: {
    registrationNumber?: string
  }
}

export type ProfileState = {
  ok?: boolean
  message?: string
  errors?: {
    email?: string
    phone?: string
    avatar?: string
    form?: string
  }
  values?: {
    phone?: string
    email?: string
  }
}

function getString(formData: FormData, key: string) {
  const value = formData.get(key)
  return typeof value === 'string' ? value.trim() : ''
}

/**
 * @summary
 * Returns the active authenticated user, or null.
 *
 * @returns The Payload user document, or null.
 *
 * @example
 * ```ts
 * const user = await getCurrentUser()
 * ```
 */
export async function getCurrentUser() {
  return getCurrentUserSession()
}

/**
 * @summary
 * Requires an active student session for portal pages.
 *
 * @returns The active student document.
 *
 * @example
 * ```ts
 * const student = await requireStudent()
 * ```
 */
export async function requireStudent() {
  const user = assertActiveUser(await getCurrentUser())
  if (!user) redirect('/sign-in')
  if (user.role === 'guardian') redirect('/main/guardian')
  if (user.role !== 'student') redirect('/sign-in')
  return user
}

/**
 * @summary
 * Requires an active student or guardian session for portal pages.
 *
 * @returns The active portal user document.
 *
 * @example
 * ```ts
 * const user = await requirePortalUser()
 * ```
 */
export async function requirePortalUser() {
  const user = assertActiveUser(await getCurrentUser())
  if (!user || (user.role !== 'student' && user.role !== 'guardian')) redirect('/sign-in')
  return user
}

/**
 * @summary
 * Signs in a portal user with registration number and password.
 *
 * @param _prevState - Previous form state.
 * @param formData - Submitted registration number and password.
 * @returns Validation or authentication errors, if any.
 *
 * @example
 * ```ts
 * await loginPortalAction({}, formData)
 * ```
 */
export async function loginPortalAction(
  _prevState: SignInState,
  formData: FormData,
): Promise<SignInState> {
  const registrationNumber = getString(formData, 'registrationNumber').toUpperCase()
  const password = typeof formData.get('password') === 'string' ? String(formData.get('password')) : ''

  const errors: SignInState['errors'] = {}
  if (!registrationNumber) errors.registrationNumber = 'Informe sua matrícula.'
  if (!password) errors.password = 'Informe sua senha.'
  if (errors.registrationNumber || errors.password) {
    return { errors, values: { registrationNumber } }
  }

  const account = await findAccountByRegistrationNumber(registrationNumber)
  if (!account || (account.role !== 'student' && account.role !== 'guardian') || !account.email) {
    return {
      errors: { form: 'Matrícula ou senha inválidos.' },
      values: { registrationNumber },
    }
  }
  if (account.active === false) {
    return {
      errors: { form: 'Sua conta está desativada. Procure a coordenação.' },
      values: { registrationNumber },
    }
  }

  try {
    const session = await authenticateByEmail({ email: account.email, password })
    if (!session) {
      return {
        errors: { form: 'Não foi possível iniciar a sessão. Tente novamente.' },
        values: { registrationNumber },
      }
    }

    await setSessionCookie(session.token, session.exp)
  } catch (e) {
    const message = e instanceof Error ? e.message : ''
    if (message.toLowerCase().includes('desativada')) {
      return { errors: { form: 'Sua conta está desativada. Procure a coordenação.' }, values: { registrationNumber } }
    }
    return {
      errors: { form: 'Matrícula ou senha inválidos.' },
      values: { registrationNumber },
    }
  }

  redirect(account.role === 'guardian' ? '/main/guardian' : '/main/student')
}

/**
 * @summary
 * Clears the session and redirects to sign-in.
 *
 * @example
 * ```ts
 * await logoutAction()
 * ```
 */
export async function logoutAction() {
  await clearSessionCookie()
  redirect('/sign-in')
}

/**
 * @summary
 * Updates the authenticated student's contact and avatar information.
 *
 * @param studentId - Target student user ID.
 * @param _prevState - Previous form state.
 * @param formData - Submitted phone, email and avatar image.
 * @returns Result state with errors or success message.
 *
 * @example
 * ```ts
 * await updateStudentProfileAction(studentId, {}, formData)
 * ```
 */
export async function updateStudentProfileAction(
  studentId: string,
  _prevState: ProfileState,
  formData: FormData,
): Promise<ProfileState> {
  const user = await getCurrentUser()
  if (!user || user.active === false || user.role !== 'student' || String(user.id) !== String(studentId)) {
    return { ok: false, errors: { form: 'Sessão inválida. Faça login novamente.' } }
  }

  const phone = getString(formData, 'phone')
  const email = getString(formData, 'email')
  const avatar = formData.get('avatar')

  const errors: ProfileState['errors'] = {}
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = 'Informe um e-mail válido.'
  }

  let avatarFile: File | null = null
  if (avatar instanceof File && avatar.size > 0) {
    if (!avatar.type.startsWith('image/')) {
      errors.avatar = 'Selecione uma imagem válida.'
    } else if (avatar.size > 5 * 1024 * 1024) {
      errors.avatar = 'A imagem deve ter no máximo 5MB.'
    } else {
      avatarFile = avatar
    }
  }

  if (errors.email || errors.avatar) {
    return { ok: false, errors, values: { phone, email } }
  }

  try {
    let avatarId: string | undefined
    if (avatarFile) {
      avatarId = await createAvatarMedia({
        buffer: Buffer.from(await avatarFile.arrayBuffer()),
        name: avatarFile.name || 'avatar.jpg',
        mimetype: avatarFile.type,
        size: avatarFile.size,
        alt: `Foto de perfil de ${user.name || 'aluno'}`,
      })
    }

    await updateUserProfile({
      id: studentId,
      phone,
      email: email || user.email,
      avatarId,
    })

    return {
      ok: true,
      message: 'Perfil atualizado com sucesso.',
      values: { phone, email },
    }
  } catch (e) {
    const message = e instanceof Error ? e.message : ''
    if (message.toLowerCase().includes('email')) {
      return { ok: false, errors: { email: 'Este e-mail já está em uso.' }, values: { phone, email } }
    }
    return { ok: false, errors: { form: 'Não foi possível salvar as alterações. Tente novamente.' }, values: { phone, email } }
  }
}
