import { Contact, ContactFormOutput } from '@/src/domain/Contact'
import { db } from '@/src/lib/db'
import { simulateLatency } from '@/src/lib/latency'
import { v4 as uuidv4 } from 'uuid'

export const getContacts = async () => {
  await simulateLatency()
  return db.contacts
}

export const getContact = async (id: string) => {
  await simulateLatency()
  return db.contacts.find((c) => c.id === id)
}

export const createContact = async (
  fields: ContactFormOutput,
): Promise<Contact> => {
  await simulateLatency()
  const newContact: Contact = {
    ...fields,
    id: uuidv4(),
  }
  db.contacts.push(newContact)
  return newContact
}
