import { getBalance } from '@/src/lib/services/wallet'
import { NextResponse } from 'next/server'

export async function GET() {
  const balance = await getBalance()
  return NextResponse.json(
    {
      balance,
    },
    { status: 200 },
  )
}
