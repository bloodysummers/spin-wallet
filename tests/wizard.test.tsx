// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, fireEvent, cleanup } from '@testing-library/react'

const mocks = vi.hoisted(() => ({
  push: vi.fn(),
  params: new URLSearchParams(),
}))

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: mocks.push }),
  useSearchParams: () => mocks.params,
}))

vi.mock('@/app/(home)/transaction/contact-step', () => ({
  default: ({
    goToStep,
  }: {
    goToStep: (s: string, p?: Record<string, string>) => void
  }) => (
    <button onClick={() => goToStep('summary', { amount: '500' })}>
      ContactStep
    </button>
  ),
}))
vi.mock('@/app/(home)/transaction/new-contact-step', () => ({
  default: () => <div>NewContactStep</div>,
}))
vi.mock('@/app/(home)/transaction/amount-step', () => ({
  default: () => <div>AmountStep</div>,
}))
vi.mock('@/app/(home)/transaction/summary-step', () => ({
  default: () => <div>SummaryStep</div>,
}))
vi.mock('@/app/(home)/transaction/confirmation-step', () => ({
  default: () => <div>ConfirmationStep</div>,
}))

import Wizard from '@/app/(home)/transaction/wizard'

beforeEach(() => {
  mocks.push.mockClear()
})

afterEach(() => cleanup())

describe('Wizard (URL como estado)', () => {
  it('renderiza el step de contacto por defecto', () => {
    mocks.params = new URLSearchParams('')
    render(<Wizard />)
    expect(screen.getByText('ContactStep')).toBeInTheDocument()
  })

  it('renderiza el step indicado en la URL', () => {
    mocks.params = new URLSearchParams(
      'step=amount&contact=contact-1&amount=500',
    )
    render(<Wizard />)
    expect(screen.getByText('AmountStep')).toBeInTheDocument()
  })

  it('cae al step contact si el step no existe', () => {
    mocks.params = new URLSearchParams('step=zzz')
    render(<Wizard />)
    expect(screen.getByText('ContactStep')).toBeInTheDocument()
  })

  it('goToStep cambia el step y preserva los params existentes', () => {
    mocks.params = new URLSearchParams(
      'contact=contact-1&step=contact&amount=500',
    )
    render(<Wizard />)
    fireEvent.click(screen.getByText('ContactStep'))
    expect(mocks.push).toHaveBeenCalledWith(
      '?contact=contact-1&step=summary&amount=500',
    )
  })
})
