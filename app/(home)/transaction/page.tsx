import { getBalance } from '@/src/lib/services/wallet'
import Wizard from './wizard'
import { getContacts } from '@/src/lib/services/contacts'
import {
  dehydrate,
  HydrationBoundary,
  QueryClient,
} from '@tanstack/react-query'
import { connection } from 'next/server'
import { Suspense } from 'react'
import { Skeleton } from '@/src/components/Skeleton'

function WizardSkeleton() {
  return (
    <div className="flex flex-col gap-4">
      <Skeleton className="h-12 w-full" />
      <div className="flex flex-col gap-4 rounded-2xl bg-white p-6 shadow-lg">
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-12 w-1/2" />
      </div>
    </div>
  )
}

async function PrefetchedWizard() {
  await connection()

  const queryClient = new QueryClient()
  await Promise.all([
    queryClient.query({
      queryKey: ['balance'],
      queryFn: getBalance,
    }),
    queryClient.query({
      queryKey: ['contacts'],
      queryFn: getContacts,
    }),
  ])

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <Wizard />
    </HydrationBoundary>
  )
}

export default function Page() {
  return (
    <div>
      <Suspense fallback={<WizardSkeleton />}>
        <PrefetchedWizard />
      </Suspense>
    </div>
  )
}
