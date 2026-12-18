'use client'

import { useForm } from '@tanstack/react-form'
import { LoginSchema } from '@/src/domain/Auth'
import { Input } from '@/src/components/Input'
import { Button } from '@/src/components/Button'
import { loginAction } from './actions'
import { useRouter, useSearchParams } from 'next/navigation'

export default function LoginForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const form = useForm({
    defaultValues: { identifier: '' },
    validators: {
      onChange: LoginSchema,
    },
    onSubmit: async ({ value }) => {
      const callbackUrl = searchParams.get('callbackUrl')
      const result = await loginAction(value)
      if (!result.ok) {
        form.setErrorMap({
          onSubmit: {
            form: result.error.message,
            fields: {},
          },
        })
      } else {
        form.reset()
        router.push(callbackUrl ?? '/')
      }
    },
  })

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        form.handleSubmit()
      }}
      className="flex flex-col gap-6 w-full"
    >
      <form.Field name="identifier">
        {(field) => (
          <Input
            label="Teléfono o email"
            type="text"
            value={field.state.value}
            onBlur={field.handleBlur}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
              field.handleChange(e.target.value)
            }
            placeholder="Ingresa tu teléfono o email"
            error={field.state.meta.errors
              .map((e) => e?.message)
              .filter((m): m is string => !!m)}
          />
        )}
      </form.Field>
      <form.Subscribe selector={(state) => [state.isSubmitting]}>
        {([isSubmitting]) => (
          <Button type="submit" variant="primary" loading={isSubmitting}>
            Ingresar
          </Button>
        )}
      </form.Subscribe>
      <form.Subscribe selector={(state) => state.errorMap.onSubmit}>
        {(error) =>
          error ? (
            <div className="bg-red-100 border border-red-300 rounded p-4">
              <span className="text-md text-red-500" role="alert">
                {error}
              </span>
            </div>
          ) : null
        }
      </form.Subscribe>
    </form>
  )
}
