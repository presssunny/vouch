import { useState } from 'react'
import { Compass, Ticket } from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import {
  getExpiringCoupons,
  getPurchasedCoupons,
  getUnpurchasedCoupons,
} from '@/api/customerCoupons'
import { queryKeys } from '@/api/queryKeys'
import { toDisplayMessage } from '@/api/problemDetail'
import { cn } from '@/lib/utils'
import { EmptyState } from '@/components/ui/EmptyState'
import { ErrorState } from '@/components/ui/ErrorState'
import { Skeleton } from '@/components/ui/Skeleton'
import { LinkButton } from '@/components/ui/Button'
import { CouponCard } from '@/features/marketplace/CouponCard'

type Tab = 'mine' | 'discover'

/**
 * No design-system Tabs component exists yet (only one consumer so far -
 * see CouponFilters's native <select> for the same call on Radix Select).
 * A plain button pair with the standard ARIA tab roles hand-wired is
 * simpler and doesn't reach for Radix Tabs ahead of a real second need.
 */
function TabButton({
  active,
  onClick,
  children,
}: {
  active: boolean
  onClick: () => void
  children: string
}) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={active}
      onClick={onClick}
      className={cn(
        'rounded-lg px-4 py-2 text-sm font-medium transition-colors',
        active
          ? 'bg-accent text-accent-ink'
          : 'text-text-muted hover:bg-surface-alt hover:text-text',
      )}
    >
      {children}
    </button>
  )
}

/**
 * The "Discover" tab (unpurchased-coupons) is intentionally not a second
 * marketplace - no search/filter/pagination, just what the customer
 * hasn't bought yet. Its own query is enabled only while that tab is
 * actually visible, so opening the dashboard doesn't fetch data nobody's
 * looking at yet.
 */
export function CustomerDashboardPage() {
  const [tab, setTab] = useState<Tab>('mine')

  const purchased = useQuery({
    queryKey: queryKeys.purchasedCoupons(),
    queryFn: getPurchasedCoupons,
  })
  const expiring = useQuery({
    queryKey: queryKeys.expiringCoupons(),
    queryFn: getExpiringCoupons,
  })
  const discover = useQuery({
    queryKey: queryKeys.unpurchasedCoupons(),
    queryFn: getUnpurchasedCoupons,
    enabled: tab === 'discover',
  })

  // `purchased` and `expiring` are independent requests with no ordering
  // guarantee - gating badges on expiring.isSuccess (rather than reading
  // expiring.data ?? []) means a coupon never flashes "not expiring" while
  // that query is still in flight or has failed; it just shows no badge
  // yet, which is silent, not a false claim either way.
  const expiringIds = new Set((expiring.data ?? []).map((coupon) => coupon.id))
  const active = tab === 'mine' ? purchased : discover

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col gap-2">
        <h1 className="font-display text-3xl font-semibold text-text">
          Customer dashboard
        </h1>
        <p className="text-text-muted">Your purchased coupons, and what's next.</p>
      </div>

      <div role="tablist" className="mb-6 flex w-fit gap-1 rounded-xl bg-surface-alt p-1">
        <TabButton active={tab === 'mine'} onClick={() => setTab('mine')}>
          My coupons
        </TabButton>
        <TabButton active={tab === 'discover'} onClick={() => setTab('discover')}>
          Discover
        </TabButton>
      </div>

      {active.isPending ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 4 }, (_, index) => (
            <Skeleton key={index} className="aspect-[4/3] w-full" />
          ))}
        </div>
      ) : active.isError ? (
        <ErrorState
          description={toDisplayMessage(active.error)}
          onRetry={() => void active.refetch()}
        />
      ) : active.data.length === 0 ? (
        tab === 'mine' ? (
          <EmptyState
            icon={<Ticket size={32} />}
            title="No coupons yet"
            description="Coupons you purchase will show up here."
            action={<LinkButton to="/marketplace">Browse the marketplace</LinkButton>}
          />
        ) : (
          <EmptyState
            icon={<Compass size={32} />}
            title="Nothing new to discover right now"
            description="You've already purchased everything currently on offer - check back later for new deals."
          />
        )
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {active.data.map((coupon) => (
            <CouponCard
              key={coupon.id}
              coupon={coupon}
              expiringSoon={
                tab === 'mine' && expiring.isSuccess && expiringIds.has(coupon.id)
              }
            />
          ))}
        </div>
      )}
    </div>
  )
}
