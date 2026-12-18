import { Skeleton } from '@/src/components/Skeleton'

export default function LoginFormFallback() {
  return (
    <div className="flex flex-col gap-6 w-full">
      <Skeleton variant="input" />
      <Skeleton variant="button" />
    </div>
  )
}
