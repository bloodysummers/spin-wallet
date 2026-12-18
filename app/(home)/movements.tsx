'use client'

import { useQuery } from '@tanstack/react-query'
import clsx from 'clsx'
import { formatMoney } from '@/src/utils/balance'
import { MovementWithContact } from '@/src/domain/Movement'
import { Skeleton } from '@/src/components/Skeleton'
import { RefreshIcon } from './header-icons'

const typeLabel = {
  income: 'Ingreso',
  expense: 'Gasto',
} as const

function initials(name: string): string {
  return name
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()
}

function MovementRow({ movement }: { movement: MovementWithContact }) {
  const date = new Date(movement.timestamp)
  const isIncome = movement.type === 'income'
  const isPending = movement.status === 'pending'

  return (
    <li className="flex items-center gap-4 px-6 py-4 transition-colors hover:bg-slate-50">
      <span
        className={clsx(
          'flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-bold',
          isPending
            ? 'bg-amber-100 text-amber-700'
            : isIncome
              ? 'bg-emerald-100 text-emerald-700'
              : 'bg-rose-100 text-rose-700',
        )}
        aria-hidden
      >
        {isPending
          ? '⏳'
          : movement.contact
            ? initials(movement.contact.name)
            : isIncome
              ? '↓'
              : '↑'}
      </span>

      <div className="min-w-0 flex-1">
        <p className="truncate font-medium text-slate-900">
          {movement.description}
        </p>
        <p className="text-xs text-slate-500">
          {isPending
            ? 'Procesándose'
            : (movement.contact?.name ?? typeLabel[movement.type])}{' '}
          · {date.toLocaleDateString('es-MX')}
        </p>
      </div>

      {isPending ? (
        <span className="rounded-full bg-amber-100 px-2.5 py-1 text-xs font-semibold text-amber-700">
          En proceso
        </span>
      ) : (
        <span
          className={clsx(
            'font-semibold tabular-nums',
            isIncome ? 'text-emerald-600' : 'text-rose-600',
          )}
        >
          {isIncome ? '+' : '−'} {formatMoney(movement.amount)}
        </span>
      )}
    </li>
  )
}

export default function Movements() {
  const { data, isPending, isError, refetch, isFetching, error } = useQuery({
    queryKey: ['movements'],
    queryFn: async () => {
      const res = await fetch('/api/wallet/movements')
      if (!res.ok) throw new Error('No se pudieron cargar los movimientos')
      const json = await res.json()
      return json.movements as MovementWithContact[]
    },
  })

  return (
    <section className="rounded-2xl bg-white shadow-lg">
      <div className="flex items-center justify-between border-b border-gray-100 px-6 py-4">
        <h2 className="font-bold text-slate-900">Movimientos</h2>
        <button
          onClick={() => refetch()}
          disabled={isFetching}
          className="flex cursor-pointer items-center gap-1.5 text-sm text-slate-600 hover:text-slate-900 disabled:cursor-wait disabled:opacity-60"
        >
          <RefreshIcon
            className={clsx('h-4 w-4', isFetching && 'animate-spin')}
          />
          Refrescar
        </button>
      </div>

      {isError ? (
        <div className="p-8 text-center">
          <p className="text-sm text-red-600">{error.message}</p>
          <button
            onClick={() => refetch()}
            className="mt-3 cursor-pointer rounded-lg bg-purple-800 px-4 py-2 text-sm font-semibold text-white hover:bg-purple-700"
          >
            Reintentar
          </button>
        </div>
      ) : isPending ? (
        <ul>
          {Array.from({ length: 4 }, (_, i) => (
            <li key={i} className="flex items-center gap-4 px-6 py-4">
              <Skeleton className="h-10 w-10 shrink-0 rounded-full" />
              <div className="flex flex-1 flex-col gap-2">
                <Skeleton className="w-40" />
                <Skeleton className="w-24" />
              </div>
            </li>
          ))}
        </ul>
      ) : data.length === 0 ? (
        <div className="p-10 text-center">
          <p className="text-sm text-slate-500">Aún no tienes movimientos.</p>
        </div>
      ) : (
        <ul className="divide-y divide-gray-100">
          {data.map((m) => (
            <MovementRow key={m.id} movement={m} />
          ))}
        </ul>
      )}
    </section>
  )
}
