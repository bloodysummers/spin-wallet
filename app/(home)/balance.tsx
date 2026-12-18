import { formatMoney } from '@/src/utils/balance'

function ChipIcon() {
  return (
    <div
      className="flex h-8 w-12 items-center justify-center rounded-md bg-amber-400/90"
      aria-hidden
    >
      <svg
        viewBox="0 0 24 24"
        className="h-5 w-5 text-amber-700"
        fill="currentColor"
      >
        <path d="M2 9h20v6H2z" />
        <path
          d="M6 9v6M18 9v6"
          stroke="#b45309"
          strokeWidth="1.5"
          fill="none"
        />
      </svg>
    </div>
  )
}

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

        <div className="relative flex items-start justify-between">
          <div className="flex flex-col gap-1">
            <span className="text-xs font-medium uppercase tracking-widest text-purple-200">
              Saldo disponible
            </span>
            <span className="text-3xl font-extrabold tracking-tight tabular-nums">
              {formatMoney(balance)}
            </span>
          </div>
          <ChipIcon />
        </div>

        <p className="relative mt-6 text-sm font-medium tracking-[0.25em] text-purple-100">
          •••• •••• •••• 4567
        </p>

        <div className="relative mt-6">{action}</div>
      </div>
    </section>
  )
}
