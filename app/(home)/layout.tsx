import Header from './header'
import { db } from '@/src/lib/db'
import { ReactQueryClientProvider } from '@/src/components/ReactQueryClientProvider'
import { getSession } from '@/src/lib/services/auth'
import { connection } from 'next/server'
import { Suspense } from 'react'
import { Skeleton } from '@/src/components/Skeleton'

async function DynamicHeader() {
  await connection()
  const session = await getSession()
  return <Header name={session?.name ?? 'Usuario'} email={db.user.email} />
}

function HeaderSkeleton() {
  return (
    <header className="sticky top-0 z-10 border-b border-gray-200 bg-white">
      <div className="mx-auto flex h-16 max-w-4xl items-center px-4">
        <Skeleton className="h-9 w-9 rounded-full" />
      </div>
    </header>
  )
}

export default function Layout({ children }: LayoutProps<'/'>) {
  return (
    <ReactQueryClientProvider>
      <div className="min-h-screen bg-gray-50">
        <Suspense fallback={<HeaderSkeleton />}>
          <DynamicHeader />
        </Suspense>
        <main className="mx-auto max-w-4xl px-4 py-8">{children}</main>
      </div>
    </ReactQueryClientProvider>
  )
}
