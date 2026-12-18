// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import {
  render,
  screen,
  fireEvent,
  cleanup,
  waitFor,
} from '@testing-library/react'

const mocks = vi.hoisted(() => ({
  balance: 8500,
  goToStep: vi.fn(),
}))

vi.mock('@/src/hooks/useBalance', () => ({
  useBalance: () => ({ data: mocks.balance }),
}))

import AmountStep from '@/app/(home)/transaction/amount-step'

const renderStep = () =>
  render(
    <AmountStep
      contactId="contact-1"
      amount={0}
      operation={undefined}
      goToStep={mocks.goToStep}
    />,
  )

const input = () => screen.getByPlaceholderText('Ingresa el monto a enviar')

const typeAmount = (v: string) =>
  fireEvent.change(input(), { target: { value: v } })

beforeEach(() => {
  mocks.goToStep.mockClear()
})

afterEach(() => cleanup())

describe('AmountStep', () => {
  it('muestra el saldo disponible', () => {
    renderStep()
    expect(screen.getByText('$8,500.00')).toBeInTheDocument()
  })

  it('valida contra el saldo al escribir', () => {
    renderStep()
    typeAmount('10000')
    expect(screen.getByRole('alert')).toHaveTextContent(
      'El monto no puede ser mayor a $8,500.00',
    )
  })

  it('no muestra error con monto válido', () => {
    renderStep()
    typeAmount('500')
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('sanitiza decimales a 2 dígitos', () => {
    renderStep()
    typeAmount('500.123')
    expect(input()).toHaveValue('500.12')
  })

  it('avanza a summary con el monto', async () => {
    renderStep()
    typeAmount('500')
    fireEvent.click(screen.getByRole('button', { name: 'Continuar' }))
    await waitFor(() => expect(mocks.goToStep).toHaveBeenCalled())
    const [step, params] = mocks.goToStep.mock.calls[0]
    expect(step).toBe('summary')
    expect(Number(params.amount)).toBe(500)
  })

  it('no avanza si el monto excede el saldo', async () => {
    renderStep()
    typeAmount('10000')
    fireEvent.click(screen.getByRole('button', { name: 'Continuar' }))
    await new Promise((r) => setImmediate(r))
    expect(mocks.goToStep).not.toHaveBeenCalled()
  })
})
