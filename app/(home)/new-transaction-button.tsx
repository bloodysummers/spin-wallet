'use client'

import { useRouter } from 'next/navigation'
import { SendIcon } from './header-icons'
import { Button } from '@/src/components/Button'

export default function NewTransactionButton() {
  const router = useRouter()

  return (
    <Button variant="inverse" onClick={() => router.push('/transaction')}>
      <SendIcon className="h-4 w-4" />
      Nueva transacción
    </Button>
  )
}
