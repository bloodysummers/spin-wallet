import { ButtonHTMLAttributes } from 'react'
import clsx from 'clsx'

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'inverse'
  loading?: boolean
  disabled?: boolean
}

export function Button({
  variant = 'primary',
  loading,
  disabled,
  ...props
}: ButtonProps) {
  return (
    <button
      {...props}
      disabled={disabled || loading}
      className={clsx(
        'py-4 px-12 rounded-md border-0 uppercase font-bold transition-colors flex w-full items-center justify-center gap-2 text-sm tracking-wide',
        !loading ? 'cursor-pointer' : 'cursor-wait',
        {
          'bg-purple-800 hover:bg-purple-900 text-white': variant === 'primary',
          'bg-slate-200 hover:bg-slate-300 text-slate-700':
            variant === 'secondary',
          'bg-white text-purple-800 shadow hover:bg-purple-50':
            variant === 'inverse',
        },
      )}
    />
  )
}
