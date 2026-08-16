import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Plus, Ticket } from 'lucide-react'
import { getCompanyStats, listMyCoupons } from '@/api/companyCoupons'
import { queryKeys } from '@/api/queryKeys'
import { toDisplayMessage } from '@/api/problemDetail'
import { Button } from '@/components/ui/Button'
import { EmptyState } from '@/components/ui/EmptyState'
import { ErrorState } from '@/components/ui/ErrorState'
import { Skeleton } from '@/components/ui/Skeleton'
import { StatTile } from '@/components/ui/StatTile'
import { formatCompactCurrency, formatCompactNumber } from '@/lib/format'
import { CompanyCouponRow } from './CompanyCouponRow'
import { CreateCouponForm } from './CreateCouponForm'

export function CompanyDashboardPage() {
  const [showCreateForm, setShowCreateForm] = useState(false)

  const stats = useQuery({
    queryKey: queryKeys.companyStats(),
    queryFn: getCompanyStats,
  })
  const coupons = useQuery({
    queryKey: queryKeys.myCoupons(),
    queryFn: listMyCoupons,
  })

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-col gap-2">
          <h1 className="font-display text-3xl font-semibold text-text">
            Company dashboard
          </h1>
          <p className="text-text-muted">Your coupons, stock, and sales at a glance.</p>
        </div>
        {!showCreateForm && (
          <Button onClick={() => setShowCreateForm(true)}>
            <Plus size={16} />
            New coupon
          </Button>
        )}
      </div>

      {stats.isPending ? (
        <div className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {Array.from({ length: 4 }, (_, index) => (
            <Skeleton key={index} className="h-24 w-full" />
          ))}
        </div>
      ) : stats.isError ? (
        <ErrorState
          className="mb-8"
          description={toDisplayMessage(stats.error)}
          onRetry={() => void stats.refetch()}
        />
      ) : (
        <div className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
          <StatTile
            label="Total coupons"
            value={formatCompactNumber(stats.data.totalCoupons)}
          />
          <StatTile
            label="Remaining inventory"
            value={formatCompactNumber(stats.data.remainingInventory)}
          />
          <StatTile
            label="Units sold"
            value={formatCompactNumber(stats.data.unitsSold)}
          />
          <StatTile label="Revenue" value={formatCompactCurrency(stats.data.revenue)} />
        </div>
      )}

      {showCreateForm && <CreateCouponForm onDone={() => setShowCreateForm(false)} />}

      {coupons.isPending ? (
        <div className="flex flex-col gap-3">
          {Array.from({ length: 3 }, (_, index) => (
            <Skeleton key={index} className="h-20 w-full" />
          ))}
        </div>
      ) : coupons.isError ? (
        <ErrorState
          description={toDisplayMessage(coupons.error)}
          onRetry={() => void coupons.refetch()}
        />
      ) : coupons.data.length === 0 ? (
        <EmptyState
          icon={<Ticket size={32} />}
          title="No coupons yet"
          description="Create your first coupon to start selling on the marketplace."
          action={<Button onClick={() => setShowCreateForm(true)}>New coupon</Button>}
        />
      ) : (
        <div className="flex flex-col gap-3">
          {coupons.data.map((coupon) => (
            <CompanyCouponRow key={coupon.id} coupon={coupon} />
          ))}
        </div>
      )}
    </div>
  )
}
