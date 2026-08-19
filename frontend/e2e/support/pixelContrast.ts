import type { Locator, Page } from '@playwright/test'

/**
 * axe-core cannot evaluate color-contrast through a background gradient -
 * it reports the check as `incomplete`, not a pass or a violation (see
 * accessibility.spec.ts / support/a11y.ts, and AuroraBackground.tsx's own
 * comment on the bug this caught). This is the manual equivalent: render
 * the actual page, screenshot it, and read real composited pixel values
 * via an in-page canvas - the only way to know the true rendered color
 * once blur/opacity/gradients are involved, since getComputedStyle can't
 * see through compositing.
 */

function relativeLuminance([r, g, b]: [number, number, number]): number {
  const [R, G, B] = [r, g, b].map((c) => {
    const s = c / 255
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4)
  }) as [number, number, number]
  return 0.2126 * R + 0.7152 * G + 0.0722 * B
}

function contrastRatio(a: [number, number, number], b: [number, number, number]): number {
  const l1 = relativeLuminance(a)
  const l2 = relativeLuminance(b)
  const [hi, lo] = l1 > l2 ? [l1, l2] : [l2, l1]
  return (hi + 0.05) / (lo + 0.05)
}

function parseRgb(css: string): [number, number, number] {
  const match = css.match(/\d+/g)
  if (!match || match.length < 3) throw new Error(`could not parse color: ${css}`)
  return [Number(match[0]), Number(match[1]), Number(match[2])]
}

/**
 * Median real contrast ratio between `locator`'s text color and its
 * actual rendered background, sampled from a horizontal row `offsetY`
 * pixels below the locator's top edge (negative = above it) across its
 * full width. Pick an offset that lands on background, not glyphs or a
 * neighboring element - see the two call sites for how that's chosen.
 *
 * Median, not minimum: 12 samples across one row can still graze a single
 * anti-aliased glyph edge pixel (a genuine partial-coverage blend, not a
 * measurement bug) even when the offset is well clear of the actual text
 * block. One low outlier among 12 shouldn't fail a check about the
 * background's real color; a majority of low samples still will.
 */
export async function medianRenderedContrast(
  page: Page,
  locator: Locator,
  offsetY: number,
): Promise<number> {
  const box = await locator.boundingBox()
  if (!box) throw new Error('locator has no bounding box - is it visible?')
  const color = parseRgb(await locator.evaluate((el) => getComputedStyle(el).color))

  const png = await page.screenshot()
  const dataUrl = `data:image/png;base64,${png.toString('base64')}`

  const samples = await page.evaluate(
    async ({ dataUrl, box, offsetY }) => {
      const img = new Image()
      await new Promise<void>((resolve, reject) => {
        img.onload = () => resolve()
        img.onerror = () => reject(new Error('failed to load screenshot into <img>'))
        img.src = dataUrl
      })
      const canvas = document.createElement('canvas')
      canvas.width = img.width
      canvas.height = img.height
      const ctx = canvas.getContext('2d')
      if (!ctx) throw new Error('2d context unavailable')
      ctx.drawImage(img, 0, 0)

      const y = Math.max(0, Math.min(canvas.height - 1, Math.round(box.y) + offsetY))
      const out: [number, number, number][] = []
      const sampleCount = 12
      for (let i = 0; i < sampleCount; i++) {
        const x = Math.round(box.x + (box.width * (i + 0.5)) / sampleCount)
        const d = ctx.getImageData(x, y, 1, 1).data
        out.push([d[0] ?? 0, d[1] ?? 0, d[2] ?? 0])
      }
      return out
    },
    { dataUrl, box, offsetY },
  )

  const ratios = samples.map((s) => contrastRatio(color, s)).sort((a, b) => a - b)
  const mid = Math.floor(ratios.length / 2)
  const median =
    ratios.length % 2 === 0
      ? ((ratios[mid - 1] ?? 0) + (ratios[mid] ?? 0)) / 2
      : (ratios[mid] ?? 0)
  return median
}
