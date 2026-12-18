'use client'

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return (
    <div className="flex flex-col items-center gap-4 py-16 text-center">
      <h2 className="text-xl font-bold text-slate-900">Algo salió mal</h2>
      <p className="text-sm text-slate-500">{error.message}</p>
      <button
        onClick={reset}
        className="cursor-pointer rounded-lg bg-purple-800 px-5 py-2.5 text-sm font-semibold text-white hover:bg-purple-700"
      >
        Reintentar
      </button>
    </div>
  )
}
