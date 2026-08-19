import { test, expect } from '@playwright/test'

test.describe('smoke: public navigation', () => {
  test('landing page renders and links to the marketplace', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    await expect(page.getByRole('link', { name: 'Vouch' })).toBeVisible()
  })

  test('navbar links reach login and register', async ({ page }) => {
    await page.goto('/')
    await page.getByRole('link', { name: 'Log in' }).click()
    await expect(page).toHaveURL(/\/login$/)
    await expect(page.getByRole('heading', { name: /log in/i })).toBeVisible()

    await page.getByRole('link', { name: 'Sign up' }).click()
    await expect(page).toHaveURL(/\/register\/customer$/)
  })

  test('an unknown route renders the 404 page, not a blank screen', async ({ page }) => {
    await page.goto('/this-route-does-not-exist')
    await expect(page.getByText(/not found/i)).toBeVisible()
  })

  test('no console errors during a basic navigation pass', async ({ page }) => {
    const errors: string[] = []
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text())
    })
    page.on('pageerror', (err) => errors.push(err.message))

    await page.goto('/')
    await page.getByRole('link', { name: 'Log in' }).click()
    await page.goto('/register/customer')
    await page.goto('/register/company')

    expect(errors).toEqual([])
  })
})
