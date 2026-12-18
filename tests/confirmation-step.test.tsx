// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import {
  render,
  screen,
  fireEvent,
  cleanup,
  waitFor,
} from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { StrictMode } from 'react'

const mocks = vi.hoisted(() => ({
  action: vi.fn(),
  uuid: vi.fn(),
  polling: { status: 'pending', receipt: undefined },
}))

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn() }),
}))
vi.mock('uuid', () => ({ v4: mocks.uuid }))
vi.mock('@/app/(home)/transaction/actions', () => ({
  executeTransactionAction: mocks.action,
}))
vi.mock('@/src/hooks/useOperationStatus', () => ({
  useOperationStatus: () => mocks.polling,
}))

import ConfirmationStep from '@/app/(home)/transaction/confirmation-step'

function renderStep(
  operation?: string,
  { strict = false }: { strict?: boolean } = {},
) {
  const qc = new QueryClient()
  const tree = (
    <QueryClientProvider client={qc}>
      <ConfirmationStep
        contactId="contact-1"
        amount={500}
        operation={operation}
        goToStep={vi.fn()}
      />
    </QueryClientProvider>
  )
  return render(strict ? <StrictMode>{tree}</StrictMode> : tree)
}

beforeEach(() => {
  mocks.action.mockReset()
  mocks.uuid.mockReset()
  mocks.polling = { status: 'pending', receipt: undefined }
})

afterEach(() => cleanup())

describe('ConfirmationStep', () => {
  it('muestra el estado pendiente mientras envía', async () => {
    mocks.uuid.mockReturnValue('op-a')
    mocks.action.mockImplementation(() => new Promise(() => {}))
    renderStep()
    // mutate() en effect deja isPending idle en el render síncrono;
    // el dispatch llega en el siguiente tick, así que se busca async.
    expect(
      await screen.findByText('Enviando tu transacción…'),
    ).toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: 'Reintentar' }),
    ).not.toBeInTheDocument()
  })

  it('renderiza el comprobante en success', async () => {
    mocks.uuid.mockReturnValue('op-b')
    mocks.action.mockResolvedValue({
      ok: true,
      data: {
        outcome: 'success',
        receipt: {
          id: 'op-b',
          amount: 500,
          contactName: 'Carlos Mendoza',
          timestamp: '2025-12-15T12:00:00Z',
          balanceAfter: 8000,
        },
      },
    })
    renderStep()
    expect(await screen.findByText('¡Transacción exitosa!')).toBeInTheDocument()
    expect(screen.getByText('Para: Carlos Mendoza')).toBeInTheDocument()
    expect(screen.getByText('Folio: op-b')).toBeInTheDocument()
    expect(screen.getByText('Saldo restante: $8,000.00')).toBeInTheDocument()
  })

  it('network_error: mensaje, retry, y el retry genera un operationId nuevo', async () => {
    mocks.uuid.mockReturnValueOnce('op-c').mockReturnValueOnce('op-c2')
    mocks.action.mockResolvedValue({
      ok: true,
      data: { outcome: 'network_error', retryable: true },
    })
    renderStep()
    expect(await screen.findByText(/Error de red/)).toBeInTheDocument()
    expect(mocks.action).toHaveBeenLastCalledWith(
      { amount: '500', contactId: 'contact-1' },
      'op-c',
    )
    fireEvent.click(screen.getByRole('button', { name: 'Reintentar' }))
    await waitFor(() => expect(mocks.action).toHaveBeenCalledTimes(2))
    expect(mocks.action).toHaveBeenLastCalledWith(
      { amount: '500', contactId: 'contact-1' },
      'op-c2',
    )
  })

  it('AppError del servidor: muestra el mensaje y botón Corregir, sin Reintentar', async () => {
    mocks.uuid.mockReturnValue('op-d')
    mocks.action.mockResolvedValue({
      ok: false,
      error: {
        code: 'INSUFFICIENT_FUNDS',
        message: 'El monto debe ser menor a $8,500.00',
      },
    })
    renderStep()
    expect(
      await screen.findByText('El monto debe ser menor a $8,500.00'),
    ).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Corregir' })).toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: 'Reintentar' }),
    ).not.toBeInTheDocument()
  })

  it('StrictMode: el doble efecto no dispara la mutación dos veces', async () => {
    mocks.action.mockResolvedValue({
      ok: true,
      data: { outcome: 'network_error', retryable: true },
    })
    renderStep('op-strict', { strict: true })
    expect(await screen.findByText(/Error de red/)).toBeInTheDocument()
    await new Promise((r) => setTimeout(r, 50))
    expect(mocks.action).toHaveBeenCalledTimes(1)
  })

  it('remount con el mismo operationId: reenvía con el mismo id (lo resuelve la idempotencia del servidor)', async () => {
    mocks.action.mockResolvedValue({
      ok: true,
      data: { outcome: 'network_error', retryable: true },
    })
    const first = renderStep('op-remount')
    await screen.findByText(/Error de red/)
    first.unmount()

    renderStep('op-remount')
    expect(await screen.findByText(/Error de red/)).toBeInTheDocument()
    expect(mocks.action).toHaveBeenCalledTimes(2)
    expect(mocks.action.mock.calls[0][1]).toBe('op-remount')
    expect(mocks.action.mock.calls[1][1]).toBe('op-remount')
  })
})
