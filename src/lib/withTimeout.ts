import { AppError } from '@/src/domain/AppError'

export function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  const timeout = new Promise<never>((_, reject) => {
    setTimeout(
      () =>
        reject(new AppError('TIMEOUT', 'El servidor no respondió a tiempo.')),
      ms,
    )
  })
  timeout.catch(() => {})
  return Promise.race([promise, timeout])
}
