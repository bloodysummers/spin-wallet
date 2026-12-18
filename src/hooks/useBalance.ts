import { useQuery } from '@tanstack/react-query'

export const useBalance = () => {
  const queryResult = useQuery({
    queryKey: ['balance'],
    queryFn: async () => {
      const res = await fetch('/api/wallet/balance')
      if (!res.ok) throw new Error('No se pudieron cargar los movimientos')
      const json = await res.json()
      return json.balance
    },
  })

  return queryResult
}
