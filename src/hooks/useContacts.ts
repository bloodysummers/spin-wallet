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
      if (res.status === 404)
        throw new Error('No se encontró el contacto.', { cause: res })
      if (!res.ok)
        throw new Error('No se pudieron cargar los datos del contacto.')
      const json = await res.json()
      return json.contact
    },
    retry: (failureCount, error) => {
      if (failureCount >= 3) return false
      const status = (error?.cause as Response)?.status
      if (status && status === 404) {
        return false
      }
      return true
    },
  })
  return queryResult
}
