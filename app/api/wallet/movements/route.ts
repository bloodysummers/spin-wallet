import { getMovements } from '@/src/lib/services/wallet'
import { NextResponse } from 'next/server'

export async function GET() {
  const movements = await getMovements()
  return NextResponse.json(
    {
      movements,
    },
    { status: 200 },
  )
}
