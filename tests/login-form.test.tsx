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
  loginAction: vi.fn(),
  push: vi.fn(),
  params: new URLSearchParams(),
}))

vi.mock('@/app/login/actions', () => ({ loginAction: mocks.loginAction }))
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: mocks.push }),
  useSearchParams: () => mocks.params,
}))

import LoginForm from '@/app/login/login-form'

const submit = (identifier: string) => {
  fireEvent.change(screen.getByPlaceholderText('Ingresa tu teléfono o email'), {
    target: { value: identifier },
  })
  fireEvent.click(screen.getByRole('button', { name: 'Ingresar' }))
}

beforeEach(() => {
  mocks.loginAction.mockReset()
  mocks.push.mockClear()
})

afterEach(() => cleanup())

describe('LoginForm', () => {
  it('muestra el error del servidor cuando el login falla', async () => {
    mocks.params = new URLSearchParams('')
    mocks.loginAction.mockResolvedValue({
      ok: false,
      error: { code: 'INVALID_CREDENTIALS', message: 'Usuario no encontrado' },
    })
    render(<LoginForm />)
    submit('ana.garcia@example.com')
    expect(await screen.findByText('Usuario no encontrado')).toBeInTheDocument()
    expect(mocks.push).not.toHaveBeenCalled()
  })

  it('redirige al home cuando el login es exitoso', async () => {
    mocks.params = new URLSearchParams('')
    mocks.loginAction.mockResolvedValue({ ok: true })
    render(<LoginForm />)
    submit('5551234567')
    await waitFor(() => expect(mocks.push).toHaveBeenCalledWith('/'))
  })

  it('respeta el callbackUrl tras un login exitoso', async () => {
    mocks.params = new URLSearchParams('callbackUrl=%2Fhome')
    mocks.loginAction.mockResolvedValue({ ok: true })
    render(<LoginForm />)
    submit('5551234567')
    await waitFor(() => expect(mocks.push).toHaveBeenCalledWith('/home'))
  })
})
