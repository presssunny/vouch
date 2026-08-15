import { AxiosError, AxiosHeaders } from 'axios'
import { describe, expect, it } from 'vitest'
import { getFieldErrors, getProblemDetail, toDisplayMessage } from './problemDetail'
import type { ProblemDetail } from './types'

function axiosErrorWith(status: number, data: unknown): AxiosError {
  return new AxiosError('Request failed', String(status), undefined, undefined, {
    status,
    statusText: 'Error',
    headers: new AxiosHeaders(),
    // @ts-expect-error - config isn't relevant to what these helpers read
    config: {},
    data,
  })
}

describe('getProblemDetail', () => {
  it('extracts a real ProblemDetail body from an axios error', () => {
    const problem: ProblemDetail = {
      type: 'about:blank',
      title: 'Conflict',
      status: 409,
      detail: 'A company with this email is already registered.',
      instance: '/api/companies/register',
    }
    expect(getProblemDetail(axiosErrorWith(409, problem))).toEqual(problem)
  })

  it('returns null for a non-axios error', () => {
    expect(getProblemDetail(new Error('boom'))).toBeNull()
  })

  it('returns null when the response body is not shaped like a ProblemDetail', () => {
    expect(getProblemDetail(axiosErrorWith(500, '<html>nginx 502</html>'))).toBeNull()
  })
})

describe('toDisplayMessage', () => {
  it('surfaces the ProblemDetail.detail text verbatim', () => {
    const problem: ProblemDetail = {
      type: 'about:blank',
      title: 'Bad Request',
      status: 400,
      detail: 'password must be at least 8 characters',
    }
    expect(toDisplayMessage(axiosErrorWith(400, problem))).toBe(
      'password must be at least 8 characters',
    )
  })

  it('reports a connectivity problem distinctly from a server error', () => {
    const noResponse = new AxiosError('Network Error')
    expect(toDisplayMessage(noResponse)).toMatch(/reach the server/i)
  })

  it('falls back to a generic message for a non-ProblemDetail 5xx', () => {
    expect(toDisplayMessage(axiosErrorWith(502, 'Bad Gateway'))).toMatch(
      /something went wrong/i,
    )
  })

  it('falls back to a generic message for a completely unknown error', () => {
    expect(toDisplayMessage('not even an Error')).toMatch(/unexpected error/i)
  })
})

describe('getFieldErrors', () => {
  it('extracts the fieldErrors map from a validation failure', () => {
    const problem: ProblemDetail = {
      type: 'about:blank',
      title: 'Bad Request',
      status: 400,
      detail: 'Validation failed for one or more fields.',
      fieldErrors: { email: 'must be a well-formed email address' },
    }
    expect(getFieldErrors(axiosErrorWith(400, problem))).toEqual({
      email: 'must be a well-formed email address',
    })
  })

  it('returns null when the error has no field-level detail', () => {
    const problem: ProblemDetail = {
      type: 'about:blank',
      title: 'Conflict',
      status: 409,
      detail: 'Sorry but the customer already buy this coupon before',
    }
    expect(getFieldErrors(axiosErrorWith(409, problem))).toBeNull()
  })
})
