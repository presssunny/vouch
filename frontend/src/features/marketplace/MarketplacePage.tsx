import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { useSearchParams } from 'react-router-dom'
import { SearchX } from 'lucide-react'
import { browseCoupons } from '@/api/coupons'
import { queryKeys } from '@/api/queryKeys'
import { toDisplayMessage } from '@/api/problemDetail'
import { EmptyState } from '@/components/ui/EmptyState'
import { ErrorState } from '@/components/ui/ErrorState'
import { Skeleton } from '@/components/ui/Skeleton'
import { CouponCard } from './CouponCard'
import { CouponFilters } from './CouponFilters'
import { Pagination } from './Pagination'
import {
  catalogParamsToSearchParams,
  parseCatalogSearchParams,
  updateCatalogFilters,
} from './catalogParams'

/**
 * Public catalog - GET /api/coupons, no auth required (browseCoupons's own
 * comment). Purchasing is what needs a CUSTOMER token, not browsing; that
 * gate lives on CouponDetailsPage instead, next to the actual purchase
 * button.
 */
export function MarketplacePage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const params = parseCatalogSearchParams(searchParams)

  const { data, isPending, isError, error, refetch } = useQuery({
    queryKey: queryKeys.catalog(params),
    queryFn: () => browseCoupons(params),
    placeholderData: keepPreviousData,
  })

  function applyFilters(patch: Partial<typeof params>) {
    setSearchParams(catalogParamsToSearchParams(updateCatalogFilters(params, patch)))
  }

  function goToPage(zeroBasedPage: number) {
    applyFilters({ page: zeroBasedPage })
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col gap-2">
        <h1 className="font-display text-3xl font-semibold text-text">Marketplace</h1>
        <p className="text-text-muted">Browse active deals from every listed company.</p>
      </div>

      <div className="mb-8">
        <CouponFilters params={params} onApply={applyFilters} />
      </div>

      {isPending ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 8 }, (_, index) => (
            <Skeleton key={index} className="aspect-[4/3] w-full" />
          ))}
        </div>
      ) : isError ? (
        <ErrorState
          description={toDisplayMessage(error)}
          onRetry={() => void refetch()}
        />
      ) : data.empty ? (
        <EmptyState
          icon={<SearchX size={32} />}
          title="No coupons match those filters"
          description="Try widening your search, or clear the filters to see everything on offer."
        />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {data.content.map((coupon) => (
              <CouponCard key={coupon.id} coupon={coupon} />
            ))}
          </div>
          <Pagination page={data} onPageChange={goToPage} />
        </>
      )}
    </div>
  )
}
