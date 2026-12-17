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
