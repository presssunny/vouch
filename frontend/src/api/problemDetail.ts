import { isAxiosError } from 'axios'
import type { ProblemDetail } from './types'

function isProblemDetail(value: unknown): value is ProblemDetail {
  return (
    typeof value === 'object' && value !== null && 'status' in value && 'detail' in value
  )
}

/** Pulls the backend's ProblemDetail out of a caught error, if it's there. */
export function getProblemDetail(error: unknown): ProblemDetail | null {
  if (isAxiosError(error) && isProblemDetail(error.response?.data)) {
    return error.response.data
  }
  return null
}

/**
 * One human-readable line for a toast/ErrorState - the single place that
 * decides "server said X" vs "no response at all" vs "something else,"
 * so that decision isn't re-implemented at every call site.
 */
export function toDisplayMessage(error: unknown): string {
  const problem = getProblemDetail(error)
  if (problem) return problem.detail

  if (isAxiosError(error)) {
    if (!error.response) return "Couldn't reach the server. Check your connection."
    return 'Something went wrong. Please try again.'
  }

  return 'An unexpected error occurred.'
}

/**
 * Validation errors (400s from @Valid/@Validated) carry a fieldErrors map
 * keyed by property name - this is what a form binds to react-hook-form's
 * setError, one field at a time, instead of just showing a generic toast.
 */
export function getFieldErrors(error: unknown): Record<string, string> | null {
  return getProblemDetail(error)?.fieldErrors ?? null
}
