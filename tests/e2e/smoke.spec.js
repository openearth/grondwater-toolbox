import { expect, test } from '@playwright/test'

test('the home page lists the tools', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'Beschikbare tools' })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Bekijken' })).toHaveCount(4)
})

test('a tool opens with the sidebar and the map', async ({ page }) => {
  await page.goto('/tools/brl')
  await expect(page.getByRole('heading', { name: 'Introductie' })).toBeVisible()
  await expect(page.locator('.mapboxgl-map')).toBeVisible()
})

test('an unknown tool falls back to the first tool', async ({ page }) => {
  await page.goto('/tools/unknown')
  await expect(page).toHaveURL(/\/tools\/abstraction$/)
})

test('abstraction step 1 asks for a pin and has no top bar buttons', async ({ page, context, baseURL }) => {
  await context.addCookies([{ name: 'gtb_tac_accepted', value: 'true', url: baseURL }])
  await page.goto('/tools/abstraction')
  await page.getByRole('link', { name: 'Volgende' }).click()
  await expect(page).toHaveURL(/\/tools\/abstraction\/step-1$/)
  await expect(page.getByText('Selecteer een punt op de kaart')).toBeVisible()
  await expect(page.getByTitle('Resetten')).toHaveCount(0)
  await expect(page.getByTitle('Selectie opslaan')).toHaveCount(0)
})

test('drainage step 1 asks for a polygon and keeps step 2 locked', async ({ page, context, baseURL }) => {
  await context.addCookies([{ name: 'gtb_tac_accepted', value: 'true', url: baseURL }])
  await page.goto('/tools/drainage')
  await page.getByRole('link', { name: 'Volgende' }).click()
  await expect(page).toHaveURL(/\/tools\/drainage\/step-1$/)
  await expect(page.getByText('Teken een polygoon')).toBeVisible()
  await expect(page.getByRole('link', { name: 'Volgende' })).toHaveClass(/v-btn--disabled/)
  await expect(page.getByTitle('Resetten')).toHaveCount(0)
})

test('brl step 1 has the import and reset buttons', async ({ page, context, baseURL }) => {
  await context.addCookies([{ name: 'gtb_tac_accepted', value: 'true', url: baseURL }])
  await page.goto('/tools/brl')
  await page.getByRole('link', { name: 'Volgende' }).click()
  await expect(page).toHaveURL(/\/tools\/brl\/step-1$/)
  await expect(page.getByTitle('Selectie importeren')).toHaveCount(1)
  await expect(page.getByTitle('Resetten')).toHaveCount(1)
  await expect(page.getByTitle('Selectie opslaan')).toHaveCount(0)
})
