import { useQuery } from '@tanstack/react-query'
import { Contact } from '@/src/domain/Contact'

export const useContacts = () => {
  const queryResult = useQuery<Contact[]>({
    queryKey: ['contacts'],
    queryFn: async () => {
      const res = await fetch('/api/contacts')
      if (!res.ok) throw new Error('No se pudieron cargar los movimientos')
      const json = await res.json()
      return json.contacts
    },
  })
  return queryResult
}

export const useContact = (contactId?: string) => {
  const queryResult = useQuery<Contact>({
    queryKey: ['contacts', contactId],
    queryFn: async () => {
      if (!contactId) throw new Error('Contacto inválido')
      const res = await fetch(`/api/contacts/${contactId}`)
      if (!res.ok) throw new Error('No se pudieron cargar los movimientos')
      const json = await res.json()
      return json.contacts
    },
  })
  return queryResult
}
