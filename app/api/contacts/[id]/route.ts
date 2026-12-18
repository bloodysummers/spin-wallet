import { getContact } from '@/src/lib/services/contacts'
import { NextResponse } from 'next/server'

export async function GET(
  _: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const id = (await params).id
  const contact = await getContact(id)
  if (!contact)
    return NextResponse.json(
      {
        contact: null,
      },
      { status: 404 },
    )
  return NextResponse.json(
    {
      contact,
    },
    { status: 200 },
  )
}
