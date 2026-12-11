import { expect, test } from '@playwright/test'

test('the app opens with the header and the map', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByText('Grondwater Toolbox')).toBeVisible()
  await expect(page.locator('.mapboxgl-map')).toBeVisible()
})
