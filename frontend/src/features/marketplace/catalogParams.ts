import type { CouponCatalogParams } from '@/api/types'

/** Matches the backend's @PageableDefault(size = 20) on GET /api/coupons -
 *  keeping the two in sync means the first page's page count math (and the
 *  "did filtering actually change anything" UX) matches what the server
 *  would have done anyway if `size` were omitted entirely. */
export const DEFAULT_PAGE_SIZE = 20

/** URL is the source of truth for filter state (shareable/bookmarkable
 *  marketplace links, browser back/forward moves through filter history)
 *  rather than component state - these two functions are the only place
 *  that translates between the two, so nothing else needs to know the
 *  param names or how numbers get parsed. */
export function parseCatalogSearchParams(
  searchParams: URLSearchParams,
): CouponCatalogParams {
  const params: CouponCatalogParams = {}

  const page = Number(searchParams.get('page'))
  params.page = Number.isInteger(page) && page > 0 ? page : 0

  const search = searchParams.get('search')
  if (search) params.search = search

  const category = searchParams.get('category')
  if (category) params.category = category

  const sort = searchParams.get('sort')
  if (sort) params.sort = sort

  const minPrice = Number(searchParams.get('minPrice'))
  if (searchParams.get('minPrice') && minPrice >= 0) params.minPrice = minPrice

  const maxPrice = Number(searchParams.get('maxPrice'))
  if (searchParams.get('maxPrice') && maxPrice >= 0) params.maxPrice = maxPrice

  return params
}

export function catalogParamsToSearchParams(
  params: CouponCatalogParams,
): URLSearchParams {
  const searchParams = new URLSearchParams()

  if (params.page) searchParams.set('page', String(params.page))
  if (params.search) searchParams.set('search', params.search)
  if (params.category) searchParams.set('category', params.category)
  if (params.sort) searchParams.set('sort', params.sort)
  if (params.minPrice !== undefined) searchParams.set('minPrice', String(params.minPrice))
  if (params.maxPrice !== undefined) searchParams.set('maxPrice', String(params.maxPrice))

  return searchParams
}

/**
 * Applies a filter change on top of the current params. A change to any
 * *filter* (search/category/price/sort) resets `page` back to 0 - without
 * this, a user three pages deep who edits a search box lands on whatever
 * page 3 of the new, narrower result set happens to be, which is usually
 * empty and reads as "no results" instead of "filters applied." An
 * explicit page change (Pagination clicking "next") is the one case that
 * should NOT reset itself.
 */
export function updateCatalogFilters(
  current: CouponCatalogParams,
  patch: Partial<CouponCatalogParams>,
): CouponCatalogParams {
  const next = { ...current, ...patch }
  if (!('page' in patch)) next.page = 0
  return next
}
