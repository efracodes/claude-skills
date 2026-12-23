import { expect, test } from '@playwright/test'

// Makes the images of the README: npm run build && npm run screenshots

test('README images', async ({ page }) => {
  await page.goto('./')
  for (const title of ['Tercero', 'Segundo', 'Primero']) {
    await page.getByLabel('Nuevo').fill(title)
    await page.keyboard.press('Enter')
    await expect(page.getByRole('listitem').first()).toContainText(title)
  }
  await page.getByRole('heading', { level: 1 }).click() // takes the focus off the field
  await page.mouse.move(0, 0)
  const shot = (name: string) => page.screenshot({ path: `docs/screenshots/${name}.png` })
  await page.emulateMedia({ colorScheme: 'light' })
  await shot('light')
  await page.emulateMedia({ colorScheme: 'dark' })
  await shot('dark')
  await page.setViewportSize({ width: 390, height: 760 })
  await shot('phone-dark')
  await page.emulateMedia({ colorScheme: 'light' })
  await shot('phone-light')
})
