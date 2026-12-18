import { test, expect } from '@playwright/test'
import { login } from './helpers'

test.describe('Flujo de transacción', () => {
  test('envía dinero a un contacto existente', async ({ page }) => {
    await login(page)

    await page.getByRole('button', { name: /Nueva transacción/i }).click()
    await expect(page).toHaveURL(/\/transaction/)

    // Paso 1: seleccionar contacto existente
    await expect(page.getByText('Favoritos')).toBeVisible()
    await page.getByRole('button', { name: /Carlos Mendoza/ }).click()

    // Paso 2: monto
    const amountInput = page.getByPlaceholder('Ingresa el monto a enviar')
    await expect(amountInput).toBeVisible()
    await amountInput.fill('125.50')
    await page.getByRole('button', { name: 'Continuar' }).click()

    // Paso 3: resumen
    await expect(
      page.getByRole('heading', { name: 'Resumen de la transacción' }),
    ).toBeVisible()
    const summary = page.locator('section', {
      has: page.getByRole('heading', { name: 'Resumen de la transacción' }),
    })
    await expect(summary.getByText('Carlos Mendoza')).toBeVisible()
    await expect(summary.getByText('$125.50')).toBeVisible()

    await page.getByRole('button', { name: 'Confirmar' }).click()

    // Paso 4: confirmación
    await expect(page.getByText('¡Transacción exitosa!')).toBeVisible()
    await expect(page.getByText('Comprobante')).toBeVisible()
    await expect(page.getByText('Para: Carlos Mendoza')).toBeVisible()
    await expect(page.getByText('Saldo restante:')).toBeVisible()

    // De vuelta al home, el movimiento nuevo aparece en la lista
    await page.getByRole('button', { name: 'Volver al inicio' }).click()
    await expect(page).toHaveURL(/\/$/)
    await expect(page.getByText('Envío a Carlos Mendoza')).toBeVisible()
  })

  test('crea un contacto nuevo y envía dinero', async ({ page }) => {
    await login(page)

    await page.getByRole('button', { name: /Nueva transacción/i }).click()
    await expect(page).toHaveURL(/\/transaction/)

    // Crear contacto nuevo desde el paso de selección
    await page.getByRole('button', { name: 'Nuevo contacto' }).click()
    await page.getByPlaceholder('Ingresa nombre o alias').fill('Beto E2E')
    await page
      .getByPlaceholder('contacto@ejemplo.com')
      .fill('beto.e2e@example.com')
    await page.getByPlaceholder('1234567890').fill('5512345678')
    await page.getByRole('button', { name: 'Crear contacto' }).click()

    // Al crear el contacto avanza directo al monto con contact=<uuid>
    const amountInput = page.getByPlaceholder('Ingresa el monto a enviar')
    await expect(amountInput).toBeVisible()
    await amountInput.fill('80')
    await page.getByRole('button', { name: 'Continuar' }).click()

    // Resumen con el contacto recién creado
    await expect(
      page.getByRole('heading', { name: 'Resumen de la transacción' }),
    ).toBeVisible()
    const summary = page.locator('section', {
      has: page.getByRole('heading', { name: 'Resumen de la transacción' }),
    })
    await expect(summary.getByText('Beto E2E')).toBeVisible()
    await expect(summary.getByText('$80.00')).toBeVisible()

    await page.getByRole('button', { name: 'Confirmar' }).click()

    // Confirmación (success)
    await expect(page.getByText('¡Transacción exitosa!')).toBeVisible()
    await expect(page.getByText('Para: Beto E2E')).toBeVisible()

    await page.getByRole('button', { name: 'Volver al inicio' }).click()
    await expect(page).toHaveURL(/\/$/)
    await expect(page.getByText('Envío a Beto E2E')).toBeVisible()
  })
})
