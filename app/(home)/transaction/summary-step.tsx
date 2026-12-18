import { v4 as uuidv4 } from 'uuid'
import { useContact } from '@/src/hooks/useContacts'
import { StepProps } from './wizard'
import { Button } from '@/src/components/Button'
import { Skeleton } from '@/src/components/Skeleton'
import { Avatar } from '@/src/components/Avatar'
import { formatMoney } from '@/src/utils/balance'

export default function SummaryStep({
  contactId,
  amount,
  goToStep,
}: StepProps) {
  const { data: contact, isPending } = useContact(contactId)

  return (
    <section className="flex flex-col gap-6">
      <h2 className="text-lg font-bold text-slate-900">
        Resumen de la transacción
      </h2>

      <div className="flex flex-col gap-6 rounded-2xl bg-white p-6 shadow-lg">
        <div className="flex items-center gap-4">
          <Avatar name={contact?.name ?? '???'} />
          <div className="flex flex-col">
            <p className="text-xs uppercase tracking-widest text-slate-500">
              Para
            </p>
            {isPending ? (
              <Skeleton className="mt-1 h-5 w-40" />
            ) : contact ? (
              <p className="font-semibold text-slate-900">{contact.name}</p>
            ) : (
              <p className="text-sm text-red-600">Contacto inválido</p>
            )}
          </div>
        </div>

        <div className="flex flex-col">
          <p className="text-xs uppercase tracking-widest text-slate-500">
            Monto
          </p>
          <p className="text-3xl font-extrabold tabular-nums text-slate-900">
            {formatMoney(amount)}
          </p>
        </div>
      </div>

      <div className="flex gap-4 max-sm:flex-col-reverse">
        <Button
          variant="secondary"
          className="w-1/3 shrink-0"
          onClick={() => goToStep('amount')}
        >
          Atrás
        </Button>
        <Button
          onClick={() => goToStep('confirmation', { operation: uuidv4() })}
          disabled={isPending || !contact}
          className="bg-purple-700 hover:bg-purple-600"
        >
          Confirmar
        </Button>
      </div>
    </section>
  )
}
