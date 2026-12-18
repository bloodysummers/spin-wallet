import { getBalance, getMovements } from '@/src/lib/services/wallet'
import Balance from './balance'
import Movements from './movements'
import NewTransactionButton from './new-transaction-button'
import { getSession } from '@/src/lib/services/auth'
import { connection } from 'next/server'
import { Suspense } from 'react'
import { Skeleton } from '@/src/components/Skeleton'
import {
  dehydrate,
  HydrationBoundary,
  QueryClient,
} from '@tanstack/react-query'

function HomeSkeleton() {
  return (
    <div className="flex flex-col gap-6">
      <Skeleton className="h-8 w-32" />
      <Skeleton className="h-48 w-full rounded-2xl" />
      <Skeleton className="h-40 w-full rounded-2xl" />
    </div>
  )
}

async function HomeContent() {
  await connection()

  const session = await getSession()

  const queryClient = new QueryClient()
  const [balance] = await Promise.all([
    queryClient.query({ queryKey: ['balance'], queryFn: getBalance }),
    queryClient.query({ queryKey: ['movements'], queryFn: getMovements }),
  ])

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <div className="flex flex-col gap-6">
        <Balance
          balance={balance}
          name={session?.name || 'Usuario'}
          action={<NewTransactionButton />}
        />
        <Movements />
      </div>
    </HydrationBoundary>
  )
}

export default function Page() {
  return (
    <Suspense fallback={<HomeSkeleton />}>
      <HomeContent />
    </Suspense>
  )
}
