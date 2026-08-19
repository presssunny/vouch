import { expect, type Page } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

/** Regression guard for the WCAG AA color-contrast fix already applied to
 *  tokens.css (--accent/--accent-hover/--text-faint) - a future token edit
 *  that reintroduces a contrast failure fails this, instead of waiting for
 *  the next manual axe-core pass to catch it. Scoped to serious/critical,
 *  matching WCAG's own A/AA conformance target (axe also flags a handful
 *  of best-practice "moderate" rules that aren't WCAG failures at all). */
export async function expectNoSeriousViolations(page: Page): Promise<void> {
  const results = await new AxeBuilder({ page }).analyze()
  const blocking = results.violations.filter(
    (violation) => violation.impact === 'serious' || violation.impact === 'critical',
  )
  expect(blocking, JSON.stringify(blocking, null, 2)).toEqual([])
}
