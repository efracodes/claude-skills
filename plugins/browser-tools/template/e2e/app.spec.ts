import { expect, test, type Page } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  page.on('pageerror', (error) => { throw error })
  await page.goto('./')
  await expect(page.getByText('Agrega lo primero')).toBeVisible()
})

const item = (page: Page, title: string) => page.getByRole('listitem').filter({ hasText: title })
async function add(page: Page, title: string) {
  await page.getByLabel('Nuevo').fill(title)
  await page.keyboard.press('Enter')
  await expect(item(page, title)).toBeVisible()
}

test('what is saved survives a reload, and what is deleted can come back', async ({ page }) => {
  await add(page, 'Uno')
  await page.reload()
  await page.getByRole('button', { name: 'Borrar Uno' }).click()
  await expect(item(page, 'Uno')).toBeHidden()
  await page.getByRole('button', { name: 'Deshacer' }).click()
  await expect(item(page, 'Uno')).toBeVisible()
})

test('two tabs see the same data, and the second survives closing the first', async ({ page, context }) => {
  await add(page, 'Desde la primera')
  const second = await context.newPage()
  await second.goto(page.url())
  await expect(item(second, 'Desde la primera')).toBeVisible()
  await page.close()
  await add(second, 'Después de cerrar')
  await second.reload()
  await expect(second.getByRole('listitem')).toHaveCount(2)
})
