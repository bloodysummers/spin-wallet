import { Skeleton } from '@/src/components/Skeleton'

export default function Loading() {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-5">
        <Skeleton className="w-24" />
        <div className="h-48 rounded-2xl bg-gray-200 dark:bg-gray-700 animate-pulse" />
      </div>
      <div className="rounded-2xl bg-white p-6 shadow-lg">
        <Skeleton className="mb-4 w-32" />
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="flex items-center gap-4 py-4">
            <Skeleton className="h-10 w-10 shrink-0 rounded-full" />
            <div className="flex flex-1 flex-col gap-2">
              <Skeleton className="w-40" />
              <Skeleton className="w-24" />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
