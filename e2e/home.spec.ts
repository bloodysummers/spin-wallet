import { test, expect } from '@playwright/test'
import { login } from './helpers'

test.describe('Home', () => {
  test('muestra saludo, saldo, acción y movimientos', async ({ page }) => {
    await login(page)

    await expect(page.getByText('Hola,')).toBeVisible()
    await expect(page.getByText('Saldo disponible')).toBeVisible()
    await expect(page.getByText(/\$\d[\d,]*\.\d{2}/).first()).toBeVisible()

    await expect(
      page.getByRole('button', { name: /Nueva transacción/i }),
    ).toBeVisible()

    await expect(
      page.getByRole('heading', { name: 'Movimientos' }),
    ).toBeVisible()
    await expect(page.getByText('Pago de nómina')).toBeVisible()
    await expect(page.getByText('Rent share')).toBeVisible()
    await expect(page.getByRole('button', { name: 'Refrescar' })).toBeVisible()
  })

  test('abre el menú de usuario con la opción de cerrar sesión', async ({
    page,
  }) => {
    await login(page)

    await page.getByRole('button', { name: /Ana García/ }).click()
    await expect(
      page.getByRole('menuitem', { name: 'Cerrar sesión' }),
    ).toBeVisible()
  })
})
