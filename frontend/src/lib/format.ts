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
