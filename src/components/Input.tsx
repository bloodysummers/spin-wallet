import { InputHTMLAttributes } from 'react'
import clsx from 'clsx'

type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string
  error?: string | string[]
}

export function Input({ label, error, className, ...props }: InputProps) {
  const errorText = Array.isArray(error)
    ? error.filter(Boolean).join(', ')
    : error

  return (
    <div className="flex flex-col gap-1 w-full">
      <label className="text-sm font-medium text-slate-700">{label}</label>
      <input
        {...props}
        className={clsx(
          'w-full px-4 py-3 rounded-md border border-slate-300',
          'text-slate-900 placeholder:text-slate-400',
          'focus:outline-none focus:border-purple-600 focus:ring-2 focus:ring-purple-200',
          errorText && 'border-red-400 focus:border-red-500 focus:ring-red-100',
          className,
        )}
      />
      {errorText && (
        <span className="text-xs text-red-500" role="alert">
          {errorText}
        </span>
      )}
    </div>
  )
}
