import { NextResponse } from 'next/server'
import { getMovementStatus } from '@/src/lib/services/transactions'

export async function GET(
  _req: Request,
  ctx: { params: Promise<{ id: string }> },
) {
  const { id } = await ctx.params
  const status = await getMovementStatus(id)

  if (!status) {
    return NextResponse.json(
      {
        ok: false,
        error: {
          code: 'NOT_FOUND',
          message: 'La operación no se encontró en el servidor.',
        },
      },
      { status: 404 },
    )
  }

  return NextResponse.json({ ok: true, data: status }, { status: 200 })
}
