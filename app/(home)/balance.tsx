import { formatMoney } from '@/src/utils/balance'

type BalanceProps = {
  balance: number
  name: string
  action: React.ReactNode
}

export default function Balance({ balance, name, action }: BalanceProps) {
  return (
    <section className="flex flex-col gap-5">
      <div>
        <p className="text-sm text-slate-500">Hola,</p>
        <h1 className="text-2xl font-bold text-slate-900">{name}</h1>
      </div>

      <div className="relative overflow-hidden rounded-2xl bg-linear-to-br from-purple-950 via-purple-800 to-purple-600 p-6 text-white shadow-xl">
        <div
          className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white/10"
          aria-hidden
        />
        <div
          className="absolute -bottom-12 -left-6 h-32 w-32 rounded-full bg-white/10"
          aria-hidden
        />

        <div className="relative flex items-start">
          <div className="flex flex-col gap-1">
            <span className="text-xs font-medium uppercase tracking-widest text-purple-200">
              Saldo disponible
            </span>
            <span className="text-3xl font-extrabold tracking-tight tabular-nums">
              {formatMoney(balance)}
            </span>
          </div>
        </div>

        <p className="relative mt-6 text-sm font-medium tracking-[0.25em] text-purple-100">
          •••• •••• •••• 4567
        </p>

        <div className="relative mt-6">{action}</div>
      </div>
    </section>
  )
}
