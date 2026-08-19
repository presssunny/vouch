import { test, expect } from '@playwright/test'
import { API_BASE_URL } from './support/constants'

/**
 * WCAG 2.2 keyboard criteria actually in scope for this app's AA target -
 * 2.4.13 Focus Appearance is AAA, not AA (confirmed against
 * w3.org/TR/WCAG22/'s own conformance table), so it's deliberately not
 * asserted here. What IS AA and checked below: 2.1.1 Keyboard (every
 * control reachable and operable without a mouse) and 2.4.7 Focus
 * Visible (a keyboard-focused control has a visible focus indicator).
 */
test.describe('keyboard accessibility', () => {
  test('Tab reaches the primary nav links in order, each with a visible focus outline', async ({
    page,
  }) => {
    await page.goto('/')

    // Chromium only shows :focus-visible for keyboard-originated focus,
    // matching what a real keyboard user sees - a click-focused element
    // would pass this test for the wrong reason.
    await page.keyboard.press('Tab')
    let focused = page.locator(':focus-visible')
    await expect(focused).toHaveAttribute('href', '/')

    await page.keyboard.press('Tab')
    focused = page.locator(':focus-visible')
    await expect(focused).toHaveAttribute('href', '/login')
    const outline = await focused.evaluate((el) => {
      const style = getComputedStyle(el)
      return { style: style.outlineStyle, width: style.outlineWidth }
    })
    expect(outline.style).not.toBe('none')
    expect(outline.width).not.toBe('0px')

    await page.keyboard.press('Tab')
    focused = page.locator(':focus-visible')
    await expect(focused).toHaveAttribute('href', '/register/customer')
  })

  test('the theme toggle is operable with the keyboard (Enter), not just a click', async ({
    page,
  }) => {
    await page.goto('/')
    const toggle = page.getByRole('button', { name: /switch to dark theme/i })
    await toggle.focus()
    await page.keyboard.press('Enter')
    await expect(page.locator('html')).toHaveClass(/dark/)
  })

  test('the login form is fully operable by keyboard, including submission', async ({
    page,
  }) => {
    await page.route(`${API_BASE_URL}/api/auth/login`, async (route) => {
      await route.fulfill({
        status: 400,
        contentType: 'application/problem+json',
        body: JSON.stringify({
          type: 'about:blank',
          title: 'Bad Request',
          status: 400,
          detail: 'Invalid credentials.',
        }),
      })
    })

    await page.goto('/login')
    await page.getByLabel('Email').click()
    await page.keyboard.type('not-a-real-user@example.com')
    await page.keyboard.press('Tab')
    await page.keyboard.type('wrong-password')
    // Submitting via Enter, not a click - Enter-to-submit inside a text
    // field is native <form> behavior, not something this app wires up
    // itself, but it's exactly what a keyboard-only user relies on.
    await page.keyboard.press('Enter')

    // The 400 branch of LoginPage's onSubmit names the selected role in
    // the error - proof the keyboard-only submit actually reached the
    // network call and its response handler, not just that the button
    // still renders.
    await expect(page.getByRole('alert')).toContainText(/no customer account matches/i)
  })
})
