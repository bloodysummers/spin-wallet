'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { ChevronDownIcon } from './header-icons'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { logoutAction } from '../login/actions'
import { Avatar } from '@/src/components/Avatar'
import { usePathname, useSearchParams } from 'next/navigation'
import { Button } from '@/src/components/Button'
import Link from 'next/link'

type HeaderProps = {
  name: string
  email: string
}

export default function Header({ name, email }: HeaderProps) {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const queryClient = useQueryClient()
  const [open, setOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  const { mutate } = useMutation({
    mutationFn: async () => {
      setOpen(false)
      queryClient.clear()
      await logoutAction()
    },
  })

  const showCancelButton = useMemo(() => {
    const transactionStep = searchParams.get('step')
    return (
      pathname.startsWith('/transaction') && transactionStep !== 'confirmation'
    )
  }, [pathname, searchParams])

  useEffect(() => {
    if (!open) return
    function handleClickOutside(e: MouseEvent) {
      if (!menuRef.current?.contains(e.target as Node)) setOpen(false)
    }
    function handleEscape(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('click', handleClickOutside)
    document.addEventListener('keydown', handleEscape)
    return () => {
      document.removeEventListener('click', handleClickOutside)
      document.removeEventListener('keydown', handleEscape)
    }
  }, [open])

  return (
    <header className="sticky top-0 z-10 border-b border-gray-200 bg-white">
      <div className="mx-auto flex h-16 max-w-4xl items-center px-4 justify-between">
        <div ref={menuRef} className="relative">
          <button
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-haspopup="menu"
            className="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1 hover:bg-gray-100"
          >
            <Avatar name={name} />
            <span className="hidden text-sm font-medium text-slate-800 sm:block">
              {name}
            </span>
            <ChevronDownIcon className="h-4 w-4 text-slate-500" />
          </button>

          {open && (
            <div
              role="menu"
              className="absolute top-full mt-2 w-64 rounded-xl border border-gray-200 bg-white py-1.5 shadow-lg"
            >
              <div className="border-b border-gray-100 px-4 py-3">
                <p className="text-sm font-semibold text-slate-900">{name}</p>
                <p className="text-xs text-slate-500">{email}</p>
              </div>
              <button
                onClick={() => mutate()}
                role="menuitem"
                className="block w-full cursor-pointer px-4 py-2 text-left text-sm text-slate-600 hover:bg-gray-50"
              >
                Cerrar sesión
              </button>
            </div>
          )}
        </div>
        {showCancelButton && (
          <Link href="/">
            <Button variant="inverse">Cancelar</Button>
          </Link>
        )}
      </div>
    </header>
  )
}
