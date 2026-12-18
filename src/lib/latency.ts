export type RandomOutcome =
  'success' | 'network_error' | 'insufficient_funds' | 'unknown_error'

const OUTCOMES: RandomOutcome[] = [
  'success',
  'network_error',
  'insufficient_funds',
  'unknown_error',
]

function forcedOutcome(): RandomOutcome | null {
  const forced = process.env.MOCK_FORCE_OUTCOME as RandomOutcome | undefined
  return forced && OUTCOMES.includes(forced) ? forced : null
}

export function simulateLatency(min = 600, max = 1500): Promise<void> {
  const delay = Math.floor(Math.random() * (max - min + 1)) + min
  return new Promise((resolve) => setTimeout(resolve, delay))
}

export function responseDelay(): Promise<void> {
  if (forcedOutcome()) return simulateLatency()
  const slow = Math.random() < 0.1
  return simulateLatency(slow ? 3500 : 600, slow ? 4500 : 1500)
}

export async function randomOutcome(): Promise<RandomOutcome> {
  const forced = forcedOutcome()
  if (forced) return forced

  const roll = Math.random()

  if (roll < 0.4) return 'success'
  if (roll < 0.6) return 'network_error'
  if (roll < 0.7) return 'insufficient_funds'
  return 'unknown_error'
}
