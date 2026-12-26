import { getPayload } from 'payload'
import configPromise from '@payload-config'
import { NextResponse } from 'next/server'
import { getUser } from '@@/domains/shared/authorization/access-policy'
import { getRiskPanel } from '@@/domains/performance/application/get-risk-panel-use-case'

export async function GET(req: Request) {
  const payload = await getPayload({ config: configPromise })
  const { user } = await payload.auth({ headers: req.headers })
  const u = getUser(user)
  if (!u || (u.role !== 'administrator' && u.role !== 'teacher')) {
    return NextResponse.json({ error: 'Não autorizado.' }, { status: 401 })
  }

  try {
    const data = await getRiskPanel({ payload, user })
    return NextResponse.json(data)
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Erro ao carregar painel.' },
      { status: error instanceof Error && error.message === 'Não autorizado.' ? 401 : 500 },
    )
  }
}
