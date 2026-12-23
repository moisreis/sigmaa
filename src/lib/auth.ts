'use server'

import configPromise from '@payload-config'
import { getPayload } from 'payload'
import { cookies, headers as getHeaders } from 'next/headers'
import { redirect } from 'next/navigation'
import type { User } from '@@/payload-types'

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

export async function getCurrentUser(): Promise<User | null> {
  const payload = await getPayload({ config: configPromise })
  const headers = await getHeaders()
  const { user } = await payload.auth({ headers })
  const typed = (user as User | null) ?? null
  if (typed?.active === false) return null
  return typed
}

function assertActiveUser(user: User | null) {
  if (!user) return null
  if (user.active === false) return null
  return user
}

export async function requireStudent() {
  const user = assertActiveUser(await getCurrentUser())
  if (!user) redirect('/sign-in')
  if (user.role === 'guardian') redirect('/main/guardian')
  if (user.role !== 'student') redirect('/sign-in')
  return user
}

export async function requirePortalUser() {
  const user = assertActiveUser(await getCurrentUser())
  if (!user || (user.role !== 'student' && user.role !== 'guardian')) redirect('/sign-in')
  return user
}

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

  const payload = await getPayload({ config: configPromise })

  const found = await payload.find({
    collection: 'users',
    where: { registrationNumber: { equals: registrationNumber } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  })

  const account = found.docs[0] as User | undefined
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
    const result = await payload.login({
      collection: 'users',
      data: { email: account.email, password },
      depth: 0,
    })

    if (!result.token) {
      return {
        errors: { form: 'Não foi possível iniciar a sessão. Tente novamente.' },
        values: { registrationNumber },
      }
    }

    const cookieStore = await cookies()
    const name = `${payload.config.cookiePrefix || 'payload'}-token`
    cookieStore.set({
      name,
      value: result.token,
      httpOnly: true,
      path: '/',
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      // Payload token expiry is configured on collection auth; 7 days is a safe default.
      maxAge:
        typeof result.exp === 'number'
          ? Math.max(0, Math.floor((result.exp * 1000 - Date.now()) / 1000))
          : 60 * 60 * 24 * 7,
    })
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

export async function logoutAction() {
  const cookieStore = await cookies()
  const payload = await getPayload({ config: configPromise })
  const name = `${payload.config.cookiePrefix || 'payload'}-token`
  cookieStore.delete(name)
  redirect('/sign-in')
}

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

  const payload = await getPayload({ config: configPromise })

  try {
    let avatarId: string | undefined
    if (avatarFile) {
      const buffer = Buffer.from(await avatarFile.arrayBuffer())
      const media = await payload.create({
        collection: 'media',
        data: { alt: `Foto de perfil de ${user.name || 'aluno'}` },
        file: {
          data: buffer,
          name: avatarFile.name || 'avatar.jpg',
          mimetype: avatarFile.type,
          size: avatarFile.size,
        },
        overrideAccess: true,
      })
      avatarId = String(media.id)
    }

    await payload.update({
      collection: 'users',
      id: studentId,
      data: {
        phone: phone || null,
        email: email || user.email,
        ...(avatarId ? { avatar: avatarId } : {}),
      },
      overrideAccess: true,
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
