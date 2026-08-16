import { format, parseISO } from 'date-fns'

/** CouponDto.price is a plain JSON number (backend BigDecimal) with no
 *  guaranteed trailing zero - always render it fixed to 2 decimals. */
export function formatPrice(price: number): string {
  return `$${price.toFixed(2)}`
}

/** startDate/endDate are `yyyy-MM-dd` date-only strings, not timestamps.
 *  parseISO (unlike `new Date(str)`) reads a date-only string as local
 *  midnight, not UTC midnight - the latter renders as the previous day
 *  in any negative-offset timezone. */
export function formatDate(dateOnly: string): string {
  return format(parseISO(dateOnly), 'MMM d, yyyy')
}

/** Dashboard stat-tile values auto-compact (1,284 / 12.9K / 4.2M) rather
 *  than always spelling out the full figure - a company/admin aggregate
 *  can plausibly get large, and a compact form is what stays readable at
 *  stat-tile display size. */
export function formatCompactNumber(value: number): string {
  return new Intl.NumberFormat(undefined, {
    notation: 'compact',
    maximumFractionDigits: 1,
  }).format(value)
}

/** Same compacting as formatCompactNumber, styled as USD - for the
 *  revenue stat tile specifically. formatPrice (full-precision, always 2
 *  decimals) is what a single coupon's exact price still uses. */
export function formatCompactCurrency(value: number): string {
  return new Intl.NumberFormat(undefined, {
    style: 'currency',
    currency: 'USD',
    notation: 'compact',
    maximumFractionDigits: 1,
  }).format(value)
}
