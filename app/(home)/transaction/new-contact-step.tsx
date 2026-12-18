import { useForm } from '@tanstack/react-form'
import { StepProps } from './wizard'
import { ContactFormFields, ContactFormSchema } from '@/src/domain/Contact'
import { createContactAction } from './actions'
import { useQueryClient } from '@tanstack/react-query'
import { Input } from '@/src/components/Input'
import { Button } from '@/src/components/Button'

export default function NewContactStep({ goToStep }: StepProps) {
  const queryClient = useQueryClient()

  const form = useForm({
    defaultValues: {
      name: '',
      email: '',
      phone: '',
      isFavorite: false,
    } as ContactFormFields,
    validators: {
      onChange: ContactFormSchema,
    },
    onSubmit: async ({ value }) => {
      const result = await createContactAction(value)
      if (!result.ok) {
        form.setErrorMap({
          onSubmit: {
            form: result.error.message,
            fields: Object.fromEntries(
              Object.entries(result.fieldErrors ?? {}).flatMap(
                ([name, messages]) =>
                  messages
                    ? [
                        [
                          name,
                          messages.map((m) => ({
                            code: 'onSubmit',
                            message: m,
                          })),
                        ],
                      ]
                    : [],
              ),
            ),
          },
        })
      } else {
        queryClient.invalidateQueries({ queryKey: ['contacts'] })
        goToStep('amount', { contact: result.data.id })
      }
    },
  })

  return (
    <section className="flex flex-col gap-4">
      <h2 className="text-lg font-bold text-slate-900">Nuevo contacto</h2>

      <form
        onSubmit={(e) => {
          e.preventDefault()
          form.handleSubmit()
        }}
        className="flex flex-col gap-6 w-full rounded-2xl bg-white p-6 shadow-lg"
      >
        <form.Field name="name">
          {(field) => (
            <Input
              label="Nombre"
              type="text"
              value={field.state.value}
              onBlur={field.handleBlur}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                field.handleChange(e.target.value)
              }
              placeholder="Ingresa nombre o alias"
              error={field.state.meta.errors
                .map((e) => e?.message)
                .filter((m): m is string => !!m)}
            />
          )}
        </form.Field>

        <form.Field name="email">
          {(field) => (
            <Input
              label="Email"
              type="text"
              value={field.state.value}
              onBlur={field.handleBlur}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                field.handleChange(e.target.value)
              }
              placeholder="contacto@ejemplo.com"
              error={field.state.meta.errors
                .map((e) => e?.message)
                .filter((m): m is string => !!m)}
            />
          )}
        </form.Field>

        <form.Field name="phone">
          {(field) => (
            <Input
              label="Teléfono"
              type="text"
              inputMode="numeric"
              maxLength={10}
              value={field.state.value}
              onBlur={field.handleBlur}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                field.handleChange(
                  e.target.value.replace(/\D/g, '').slice(0, 10),
                )
              }
              placeholder="1234567890"
              error={field.state.meta.errors
                .map((e) => e?.message)
                .filter((m): m is string => !!m)}
            />
          )}
        </form.Field>

        <form.Field name="isFavorite">
          {(field) => (
            <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-700">
              <input
                type="checkbox"
                checked={field.state.value}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  field.handleChange(e.target.checked)
                }
                className="h-4 w-4 accent-purple-800"
              />
              Agregar a Favoritos
            </label>
          )}
        </form.Field>

        <form.Subscribe selector={(state) => [state.isSubmitting]}>
          {([isSubmitting]) => (
            <Button type="submit" variant="primary" loading={isSubmitting}>
              Crear contacto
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

        <Button
          type="button"
          variant="secondary"
          onClick={() => goToStep('contact')}
        >
          Atrás
        </Button>
      </form>
    </section>
  )
}
