import { expect, Page } from '@playwright/test'

export const USER_EMAIL = 'ana.garcia@example.com'

async function waitForLoginHydration(page: Page) {
  await page.waitForFunction(() => {
    const input = document.querySelector(
      'input[placeholder="Ingresa tu teléfono o email"]',
    )
    return (
      !!input && Object.keys(input).some((k) => k.startsWith('__reactProps$'))
    )
  })
}

export async function gotoLogin(page: Page) {
  await page.goto('/login')
  await waitForLoginHydration(page)
}

export async function fillLogin(page: Page, identifier: string) {
  await page.getByPlaceholder('Ingresa tu teléfono o email').fill(identifier)
}

export async function login(page: Page) {
  await gotoLogin(page)
  await fillLogin(page, USER_EMAIL)
  await page.getByRole('button', { name: 'Ingresar' }).click()
  await expect(page).toHaveURL(/\/$/)
  await expect(page.getByText('Saldo disponible')).toBeVisible()
}
