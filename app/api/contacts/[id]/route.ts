import { getContact } from '@/src/lib/services/contacts'
import { NextResponse } from 'next/server'

export async function GET(
  _: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const id = (await params).id
  const contacts = await getContact(id)
  return NextResponse.json(
    {
      contacts,
    },
    { status: 200 },
  )
}
