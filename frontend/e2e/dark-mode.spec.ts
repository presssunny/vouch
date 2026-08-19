import { test, expect } from '@playwright/test'
import { expectNoSeriousViolations } from './support/a11y'

/**
 * Exercises the app's actual dark-mode mechanism (see hooks/useTheme.ts)
 * rather than emulateMedia({ colorScheme: 'dark' }) - this app's tokens
 * flip on a `.dark` class that useTheme toggles and persists to
 * localStorage, not on prefers-color-scheme directly, so emulating the OS
 * preference alone would never touch that class and this test would
 * silently scan light mode twice. Clicking the real toggle button is the
 * only way to actually exercise that path.
 */
test.describe('dark mode', () => {
  test('the theme toggle flips the .dark class and the computed background', async ({
    page,
  }) => {
    await page.goto('/')

    const html = page.locator('html')
    await expect(html).not.toHaveClass(/dark/)
    const lightBg = await html.evaluate((el) =>
      getComputedStyle(el).getPropertyValue('--bg'),
    )

    await page.getByRole('button', { name: /switch to dark theme/i }).click()

    await expect(html).toHaveClass(/dark/)
    const darkBg = await html.evaluate((el) =>
      getComputedStyle(el).getPropertyValue('--bg'),
    )
    expect(darkBg.trim()).not.toBe(lightBg.trim())

    // Persisted, not just in-memory - a reload should stay dark.
    await page.reload()
    await expect(html).toHaveClass(/dark/)
  })

  test('landing page has no serious/critical violations in dark mode', async ({
    page,
  }) => {
    await page.goto('/')
    await page.getByRole('button', { name: /switch to dark theme/i }).click()
    await expect(page.locator('html')).toHaveClass(/dark/)
    await expectNoSeriousViolations(page)
  })

  test('login page has no serious/critical violations in dark mode', async ({ page }) => {
    await page.goto('/login')
    await page.getByRole('button', { name: /switch to dark theme/i }).click()
    await expect(page.locator('html')).toHaveClass(/dark/)
    await expectNoSeriousViolations(page)
  })
})
