import { useForm } from '@tanstack/react-form'
import { StepProps } from './wizard'
import { AmountFormSchema } from '@/src/domain/Transaction'
import { Input } from '@/src/components/Input'
import { Button } from '@/src/components/Button'
import { useBalance } from '@/src/hooks/useBalance'
import { formatMoney } from '@/src/utils/balance'

export default function AmountStep({ goToStep }: StepProps) {
  const { data: balance } = useBalance()

  const form = useForm({
    defaultValues: { amount: '' },
    validators: {
      onChange: AmountFormSchema.refine((data) => data.amount <= balance, {
        message: `El monto no puede ser mayor a ${formatMoney(balance)}`,
        path: ['amount'],
      }),
    },
    onSubmit: async ({ value }) => {
      goToStep('summary', { amount: value.amount })
    },
  })

  const handleDecimalChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    handleChange: (val: string) => void,
  ) => {
    const sanitized = e.target.value
      .replace(/[^0-9.]/g, '')
      .replace(/(\..*?)\..*/g, '$1')
      .replace(/(\.\d{2})\d+/g, '$1')

    handleChange(sanitized)
  }

  return (
    <section className="flex flex-col gap-6">
      {balance !== undefined && (
        <p className="text-sm text-slate-600">
          Saldo disponible:{' '}
          <span className="font-semibold tabular-nums text-slate-900">
            {formatMoney(balance)}
          </span>
        </p>
      )}

      <form
        onSubmit={(e) => {
          e.preventDefault()
          form.handleSubmit()
        }}
        className="flex flex-col gap-6 w-full rounded-2xl bg-white p-6 shadow-lg"
      >
        <form.Field name="amount">
          {(field) => (
            <Input
              label="Monto"
              type="text"
              inputMode="decimal"
              value={field.state.value ?? ''}
              onBlur={field.handleBlur}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                handleDecimalChange(e, field.handleChange)
              }
              placeholder="Ingresa el monto a enviar"
              error={field.state.meta.errors
                .map((e) => e?.message)
                .filter((m): m is string => !!m)}
            />
          )}
        </form.Field>

        <div className="flex gap-4 max-sm:flex-col-reverse">
          <Button
            type="button"
            variant="secondary"
            onClick={() => goToStep('contact')}
          >
            Atrás
          </Button>

          <form.Subscribe selector={(state) => [state.isSubmitting]}>
            {([isSubmitting]) => (
              <Button type="submit" variant="primary" loading={isSubmitting}>
                Continuar
              </Button>
            )}
          </form.Subscribe>
        </div>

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
    </section>
  )
}
