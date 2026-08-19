import { test, expect } from '@playwright/test'
import { medianRenderedContrast } from './support/pixelContrast'

/**
 * Regression guard for a real bug this project's a11y work found: axe-core
 * reports color-contrast as `incomplete` (not pass/fail) on any text over
 * AuroraBackground's gradient/blur, since it can't determine a composited
 * background through a filter - so accessibility.spec.ts's axe scan
 * silently doesn't check the landing hero's contrast at all. Manual
 * measurement (real screenshot, real composited pixels, not computed) found
 * the hero subheading dropping to ~3.15:1 against WCAG AA's 4.5:1 floor at
 * the blob opacity this component originally shipped with - see
 * AuroraBackground.tsx's own comment on the fix. This test is what keeps
 * that fixed instead of just documented.
 */
test.describe('landing hero contrast (real pixels, not axe)', () => {
  for (const dark of [false, true]) {
    test(`hero heading and subheading stay above 4.5:1 in ${dark ? 'dark' : 'light'} mode`, async ({
      page,
    }) => {
      await page.goto('/')
      if (dark) {
        await page.getByRole('button', { name: /switch to dark theme/i }).click()
        await expect(page.locator('html')).toHaveClass(/dark/)
      }

      const heading = page.getByRole('heading', { level: 1 })
      const subheading = page.locator('p.text-text-muted').first()
      const headingBox = await heading.boundingBox()
      const subheadingBox = await subheading.boundingBox()
      if (!headingBox || !subheadingBox) throw new Error('hero text not visible')

      // Sample the midpoint of the gap between the two elements - clear of
      // both this element's own glyphs and the neighbor's, regardless of
      // exact font metrics at whatever viewport this runs at.
      const gapMid = Math.round((headingBox.y + headingBox.height + subheadingBox.y) / 2)

      const headingRatio = await medianRenderedContrast(
        page,
        heading,
        gapMid - headingBox.y,
      )
      const subheadingRatio = await medianRenderedContrast(
        page,
        subheading,
        gapMid - subheadingBox.y,
      )

      expect(headingRatio, 'heading vs. hero background').toBeGreaterThanOrEqual(4.5)
      expect(subheadingRatio, 'subheading vs. hero background').toBeGreaterThanOrEqual(
        4.5,
      )
    })
  }
})
