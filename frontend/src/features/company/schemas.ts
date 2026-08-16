import { z } from 'zod'

/** Today as yyyy-MM-dd in the *local* zone, matching what a native
 *  `<input type="date">` sends and what the backend's LocalDate expects -
 *  a UTC-based ISO slice would be wrong for anyone west of Greenwich near
 *  midnight. */
function todayDateOnly(): string {
  const now = new Date()
  const offsetMs = now.getTimezoneOffset() * 60_000
  return new Date(now.getTime() - offsetMs).toISOString().slice(0, 10)
}

/**
 * Mirrors CouponDto's Bean Validation exactly: category/title/description
 * @NotBlank, startDate/endDate @NotNull, endDate additionally
 * @FutureOrPresent, amount @PositiveOrZero, price @DecimalMin(0.0,
 * inclusive = false). No startDate-before-endDate check - the backend
 * doesn't enforce one either (CouponDto has no such constraint), so this
 * doesn't invent a rule the server wouldn't back up.
 */
export const createCouponSchema = z.object({
  category: z.string().min(1, 'Category is required'),
  title: z.string().min(1, 'Title is required'),
  startDate: z.string().min(1, 'Start date is required'),
  endDate: z
    .string()
    .min(1, 'End date is required')
    .refine((date) => date >= todayDateOnly(), 'End date must not be in the past'),
  // Validate the raw string as non-empty *before* piping into
  // z.coerce.number() - coercion alone turns a blank field into 0
  // (Number('') === 0), which would silently pass amount's .min(0) and
  // let a company create a coupon with 0 stock without ever being told.
  // The z.coerce.number() itself needs its own invalid_type_error too -
  // a non-numeric, non-empty value (typed on some browsers' number
  // inputs, or pasted in) coerces to NaN and fails the base type check
  // before .int()/.min() ever run, and without this it surfaces zod's raw
  // "Expected number, received nan" instead of a message this form owns.
  amount: z
    .string()
    .min(1, 'Amount is required')
    .pipe(
      z.coerce
        .number({ invalid_type_error: 'Amount must be a number' })
        .int('Amount must be a whole number')
        .min(0, 'Amount cannot be negative'),
    ),
  description: z.string().min(1, 'Description is required'),
  price: z
    .string()
    .min(1, 'Price is required')
    .pipe(
      z.coerce
        .number({ invalid_type_error: 'Price must be a number' })
        .positive('Price must be greater than 0'),
    ),
  // z.preprocess trims first so a whitespace-only value normalizes to ''
  // and matches the empty-string branch, instead of failing .url() with a
  // confusing "Enter a valid URL" for what the user sees as a blank,
  // untouched optional field.
  image: z.preprocess(
    (value) => (typeof value === 'string' ? value.trim() : value),
    z.union([z.string().url('Enter a valid URL'), z.literal('')]),
  ),
})
// amount/price/image now transform (string input -> number/string output),
// so the form's input shape (what register() fields hold) and its output
// shape (what onSubmit receives) genuinely differ - z.input/z.output,
// not one z.infer, matching react-hook-form's <TFieldValues, TContext,
// TTransformedValues> generic below.
export type CreateCouponFormInput = z.input<typeof createCouponSchema>
export type CreateCouponFormValues = z.output<typeof createCouponSchema>
