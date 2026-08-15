import { useEffect, useState, type FormEvent } from 'react'
import { Search } from 'lucide-react'
import type { CouponCatalogParams } from '@/api/types'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'

interface CouponFiltersProps {
  params: CouponCatalogParams
  onApply: (patch: Partial<CouponCatalogParams>) => void
}

const DEFAULT_SORT = 'endDate,asc'

const SORT_OPTIONS = [
  { value: DEFAULT_SORT, label: 'Ending soonest' },
  { value: 'price,asc', label: 'Price: low to high' },
  { value: 'price,desc', label: 'Price: high to low' },
]

/**
 * search/category/price submit together on "Apply," not per keystroke -
 * there's no debounce infra in this codebase yet, and firing a request on
 * every keystroke would hammer a public, unauthenticated endpoint. Sort
 * applies immediately on change instead: a <select> change is already one
 * deliberate action, not a keystroke stream, so there's nothing to batch.
 *
 * Category is an exact, case-insensitive match on the backend (see
 * CouponSpecifications.catalogFilter) rather than a substring search like
 * `search` is - the placeholder below says so instead of a dropdown of
 * categories fabricated from whatever's on the current page.
 */
export function CouponFilters({ params, onApply }: CouponFiltersProps) {
  const [search, setSearch] = useState(params.search ?? '')
  const [category, setCategory] = useState(params.category ?? '')
  const [minPrice, setMinPrice] = useState(params.minPrice?.toString() ?? '')
  const [maxPrice, setMaxPrice] = useState(params.maxPrice?.toString() ?? '')

  // Re-sync local drafts when the filters change from elsewhere (browser
  // back/forward, the Clear button) - `params` is a fresh object every
  // render, so this can't just run unconditionally on every render.
  useEffect(() => {
    setSearch(params.search ?? '')
    setCategory(params.category ?? '')
    setMinPrice(params.minPrice?.toString() ?? '')
    setMaxPrice(params.maxPrice?.toString() ?? '')
  }, [params.search, params.category, params.minPrice, params.maxPrice])

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    onApply({
      search: search.trim() || undefined,
      category: category.trim() || undefined,
      minPrice: minPrice ? Number(minPrice) : undefined,
      maxPrice: maxPrice ? Number(maxPrice) : undefined,
    })
  }

  function handleClear() {
    onApply({
      search: undefined,
      category: undefined,
      minPrice: undefined,
      maxPrice: undefined,
    })
  }

  const hasFilters = Boolean(
    params.search ||
    params.category ||
    params.minPrice !== undefined ||
    params.maxPrice !== undefined,
  )

  return (
    <form onSubmit={handleSubmit} className="flex flex-wrap items-end gap-3">
      <Input
        label="Search"
        placeholder="Coupon title..."
        value={search}
        onChange={(event) => setSearch(event.target.value)}
        className="w-48"
      />
      <Input
        label="Category"
        placeholder="Exact match, e.g. Food"
        value={category}
        onChange={(event) => setCategory(event.target.value)}
        className="w-40"
      />
      <Input
        label="Min price"
        type="number"
        min={0}
        step="0.01"
        value={minPrice}
        onChange={(event) => setMinPrice(event.target.value)}
        className="w-24"
      />
      <Input
        label="Max price"
        type="number"
        min={0}
        step="0.01"
        value={maxPrice}
        onChange={(event) => setMaxPrice(event.target.value)}
        className="w-24"
      />

      <div className="flex flex-col gap-1.5">
        <label htmlFor="catalog-sort" className="text-sm font-medium text-text">
          Sort by
        </label>
        <select
          id="catalog-sort"
          value={params.sort ?? DEFAULT_SORT}
          onChange={(event) => onApply({ sort: event.target.value })}
          className="h-10 rounded-lg border border-border-strong bg-surface px-3 text-sm text-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          {SORT_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      <div className="flex gap-2">
        <Button type="submit" variant="secondary">
          <Search size={16} />
          Apply
        </Button>
        {hasFilters && (
          <Button type="button" variant="ghost" onClick={handleClear}>
            Clear
          </Button>
        )}
      </div>
    </form>
  )
}
