'use client'

import type { ReactNode } from 'react'
import {
  QueryClient,
  QueryClientConfig,
  QueryClientProvider,
} from '@tanstack/react-query'

let browserQueryClient: QueryClient | undefined

const defaultOptions: QueryClientConfig = {
  defaultOptions: {
    queries: {
      staleTime: 60 * 1000,
    },
  },
}

function getQueryClient() {
  if (typeof window === 'undefined') return new QueryClient(defaultOptions)
  browserQueryClient ??= new QueryClient(defaultOptions)
  return browserQueryClient
}

export function ReactQueryClientProvider({
  children,
}: {
  children: ReactNode
}) {
  return (
    <QueryClientProvider client={getQueryClient()}>
      {children}
    </QueryClientProvider>
  )
}
