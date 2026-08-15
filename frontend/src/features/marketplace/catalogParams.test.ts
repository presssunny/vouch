import { describe, expect, it } from 'vitest'
import {
  catalogParamsToSearchParams,
  parseCatalogSearchParams,
  updateCatalogFilters,
} from './catalogParams'

describe('parseCatalogSearchParams', () => {
  it('defaults to page 0 with no other filters when the URL is empty', () => {
    expect(parseCatalogSearchParams(new URLSearchParams())).toEqual({ page: 0 })
  })

  it('reads every filter param off the URL', () => {
    const searchParams = new URLSearchParams(
      'page=2&search=sushi&category=Food&sort=price,asc&minPrice=10&maxPrice=50',
    )
    expect(parseCatalogSearchParams(searchParams)).toEqual({
      page: 2,
      search: 'sushi',
      category: 'Food',
      sort: 'price,asc',
      minPrice: 10,
      maxPrice: 50,
    })
  })

  it('falls back to page 0 for a negative or non-numeric page value', () => {
    expect(parseCatalogSearchParams(new URLSearchParams('page=-3')).page).toBe(0)
    expect(parseCatalogSearchParams(new URLSearchParams('page=nope')).page).toBe(0)
  })

  it('ignores blank filter values instead of sending empty strings to the API', () => {
    const searchParams = new URLSearchParams('search=&category=')
    expect(parseCatalogSearchParams(searchParams)).toEqual({ page: 0 })
  })
})

describe('catalogParamsToSearchParams', () => {
  it('omits page=0 and every unset filter, keeping the URL clean', () => {
    expect(catalogParamsToSearchParams({ page: 0 }).toString()).toBe('')
  })

  it('round-trips through parseCatalogSearchParams', () => {
    const original = {
      page: 2,
      search: 'sushi',
      category: 'Food',
      sort: 'price,asc',
      minPrice: 10,
      maxPrice: 50,
    }
    expect(parseCatalogSearchParams(catalogParamsToSearchParams(original))).toEqual(
      original,
    )
  })
})

describe('updateCatalogFilters', () => {
  it('resets page to 0 when a filter changes', () => {
    const current = { page: 3, search: 'old' }
    expect(updateCatalogFilters(current, { search: 'new' })).toEqual({
      page: 0,
      search: 'new',
    })
  })

  it('keeps the explicit page number when only page changes', () => {
    const current = { page: 0, search: 'sushi' }
    expect(updateCatalogFilters(current, { page: 4 })).toEqual({
      page: 4,
      search: 'sushi',
    })
  })
})
