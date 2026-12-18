import { test, expect } from '@playwright/test'
import { fillLogin, gotoLogin, USER_EMAIL } from './helpers'

test.describe('Login', () => {
  test('sin sesión redirige a /login', async ({ page }) => {
    await page.goto('/')
    await expect(page).toHaveURL(/\/login/)
    await expect(
      page.getByPlaceholder('Ingresa tu teléfono o email'),
    ).toBeVisible()
  })

  test('muestra validación con el campo vacío', async ({ page }) => {
    await gotoLogin(page)
    await page.getByRole('button', { name: 'Ingresar' }).click()
    await expect(page.getByText('Campo requerido')).toBeVisible()
  })

  test('muestra el error del servidor con un usuario inexistente', async ({
    page,
  }) => {
    await gotoLogin(page)
    await fillLogin(page, 'nadie@example.com')
    await page.getByRole('button', { name: 'Ingresar' }).click()
    await expect(page.getByText('Usuario no encontrado')).toBeVisible()
  })

  test('inicia sesión y navega al home', async ({ page }) => {
    await gotoLogin(page)
    await fillLogin(page, USER_EMAIL)
    await page.getByRole('button', { name: 'Ingresar' }).click()

    await expect(page).toHaveURL(/\/$/)
    await expect(
      page.getByRole('heading', { name: 'Ana García' }),
    ).toBeVisible()
    await expect(page.getByText('Saldo disponible')).toBeVisible()
  })
})
