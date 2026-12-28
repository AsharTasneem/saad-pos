import { expect, test } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

const pages = ['/', '/solutions', '/accounting-tools', '/pos-point-of-sale', '/peripheral-devices', '/clover', '/pax', '/nrs', '/dejavoo', '/valor', '/in-store-atms', '/about', '/blog', '/contact', '/book-a-demo', '/privacy-policy', '/blog/countertop-wireless-or-full-station', '/devices/clover-flex', '/devices/valor-vl100-pro']
const viewports = { desktop: { width: 1440, height: 900 }, tablet: { width: 820, height: 1100 }, mobile: { width: 390, height: 844 } }

for (const [name, viewport] of Object.entries(viewports)) {
  test.describe(name, () => {
    test.use({ viewport })
    for (const path of pages) {
      test('no horizontal overflow: ' + path, async ({ page }) => {
        await page.goto(path)
        expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0)
      })
    }
  })
}

test.describe('accessibility', () => {
  for (const path of pages) {
    test('no WCAG A/AA violations: ' + path, async ({ page }) => {
      await page.goto(path)
      await page.waitForTimeout(900) // let the entrance animation finish so colours are final
      const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze()
      expect(results.violations.map((v) => v.id + ': ' + v.nodes[0]?.target.join(' '))).toEqual([])
    })
  }
})

test('unknown address shows the not-found page', async ({ page }) => {
  const res = await page.goto('/does-not-exist')
  expect(res?.status()).toBe(404)
  await expect(page.getByRole('heading', { name: /does not exist/i })).toBeVisible()
})

test('trailing slash is removed by the proxy', async ({ page }) => {
  await page.goto('/about/')
  await expect(page).toHaveURL(/\/about$/)
})

test('CMS form: validates, then submits', async ({ page }) => {
  await page.goto('/book-a-demo')
  await page.getByRole('button', { name: 'Book my free demo' }).click()
  await expect(page.getByText('This field is required.').first()).toBeVisible()
  const main = page.locator('main')
  await main.getByLabel('Your name').fill('E2E Test')
  await main.getByLabel('Email', { exact: false }).fill('e2e@example.com')
  await main.getByLabel('Phone').fill('555 010 0100')
  await main.getByLabel(/I agree to be contacted/).check()
  await page.waitForTimeout(1800) // forms ignore instant submissions (anti-spam)
  await main.getByRole('button', { name: 'Book my free demo' }).click()
  await expect(page.getByText('Demo request received.')).toBeVisible()
})

test('menu opens, shows the links and closes with the keyboard', async ({ page }) => {
  await page.setViewportSize(viewports.mobile)
  await page.goto('/')
  await page.getByRole('button', { name: 'Menu' }).click()
  await expect(page.locator('#site-menu')).toBeVisible()
  await expect(page.locator('#site-menu').getByRole('link', { name: 'About' })).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.locator('#site-menu')).toBeHidden()
})

test('blog category filter narrows the list', async ({ page }) => {
  await page.goto('/blog')
  const cards = page.locator('main ul li a[href^="/blog/"]')
  const all = await cards.count()
  await page.getByRole('button', { name: 'Reading statements' }).click()
  await expect(cards).not.toHaveCount(all)
})
