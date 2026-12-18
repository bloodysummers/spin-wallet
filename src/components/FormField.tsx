import { FieldsetHTMLAttributes, ReactNode } from 'react'
import clsx from 'clsx'

type FormFieldProps = FieldsetHTMLAttributes<HTMLFieldSetElement> & {
  label: string
  error?: string[]
  children: ReactNode
}

export function FormField({
  label,
  error,
  children,
  className,
  ...props
}: FormFieldProps) {
  const errorText = error?.filter(Boolean).join(', ')

  return (
    <fieldset
      {...props}
      className={clsx('flex flex-col gap-1 w-full border-0 p-0 m-0', className)}
    >
      <label className="text-sm font-medium text-slate-700">{label}</label>
      {children}
      {errorText && (
        <span className="text-xs text-red-500" role="alert">
          {errorText}
        </span>
      )}
    </fieldset>
  )
}
