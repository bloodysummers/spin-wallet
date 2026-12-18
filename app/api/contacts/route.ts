import { getContacts } from '@/src/lib/services/contacts'
import { NextResponse } from 'next/server'

export async function GET() {
  const contacts = await getContacts()
  return NextResponse.json(
    {
      contacts,
    },
    { status: 200 },
  )
}
