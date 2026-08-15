import { useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { isAxiosError } from 'axios'
import { CheckCircle2, PackageX, SearchX } from 'lucide-react'
import { getCoupon } from '@/api/coupons'
import { purchaseCoupon } from '@/api/customerCoupons'
import { queryKeys } from '@/api/queryKeys'
import { toDisplayMessage } from '@/api/problemDetail'
import { useAuthStore } from '@/features/auth/authStore'
import { Button, LinkButton } from '@/components/ui/Button'
import { Card, CardContent } from '@/components/ui/Card'
import { EmptyState } from '@/components/ui/EmptyState'
import { Skeleton } from '@/components/ui/Skeleton'
import { formatDate, formatPrice } from '@/lib/format'

/** 409 CONFLICT covers two different backend rejections (CouponOutOfStock
 *  and "already purchased before" - see CustomerAdvice) that share no
 *  discriminator except their raw exception message, which reads as
 *  unpolished English ("Sorry but the customer already buy this coupon
 *  before"). Rather than substring-matching that text to tell the two
 *  apart, show one message covering both and let the refetched `amount`
 *  (sold out) or the customer's own "My coupons" list reveal which one it
 *  actually was. */
const PURCHASE_CONFLICT_MESSAGE =
  "This coupon isn't available to purchase right now - you may already own it, or it just sold out."

export function CouponDetailsPage() {
  const { uuid } = useParams<{ uuid: string }>()
  const location = useLocation()
  const role = useAuthStore((state) => state.role)
  const token = useAuthStore((state) => state.token)
  const queryClient = useQueryClient()
  const [purchaseError, setPurchaseError] = useState<string | null>(null)

  const {
    data: coupon,
    isPending,
    isError,
  } = useQuery({
    queryKey: queryKeys.coupon(uuid!),
    queryFn: () => getCoupon(uuid!),
    enabled: Boolean(uuid),
  })

  const purchase = useMutation({
    mutationFn: () => purchaseCoupon(uuid!),
    onMutate: () => setPurchaseError(null),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.catalogAll() })
      void queryClient.invalidateQueries({ queryKey: queryKeys.coupon(uuid!) })
      void queryClient.invalidateQueries({ queryKey: queryKeys.purchasedCoupons() })
      void queryClient.invalidateQueries({ queryKey: queryKeys.unpurchasedCoupons() })
    },
    onError: (error) => {
      // The coupon's own amount may be stale (someone else bought the
      // last unit) - refetch it either way so "Sold out" shows up instead
      // of a purchase button the next click would just 409 on again.
      void queryClient.invalidateQueries({ queryKey: queryKeys.catalogAll() })
      void queryClient.invalidateQueries({ queryKey: queryKeys.coupon(uuid!) })

      if (isAxiosError(error) && error.response?.status === 409) {
        setPurchaseError(PURCHASE_CONFLICT_MESSAGE)
      } else {
        setPurchaseError(toDisplayMessage(error))
      }
    },
  })

  if (isPending) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
        <Skeleton className="aspect-[16/9] w-full" />
        <Skeleton className="mt-6 h-8 w-2/3" />
        <Skeleton className="mt-3 h-4 w-1/3" />
      </div>
    )
  }

  // The backend can't distinguish "no such coupon" from "expired" (see
  // coupons.ts's getCoupon comment) - so neither can this message.
  if (isError || !coupon) {
    return (
      <div className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-lg items-center justify-center px-4">
        <EmptyState
          icon={<SearchX size={32} />}
          title="Coupon not found"
          description="This coupon doesn't exist, or it's already expired."
          action={<LinkButton to="/marketplace">Back to the marketplace</LinkButton>}
        />
      </div>
    )
  }

  const soldOut = coupon.amount <= 0
  const from = encodeURIComponent(location.pathname)

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="aspect-[16/9] w-full overflow-hidden rounded-xl bg-surface-alt">
        {coupon.image ? (
          <img src={coupon.image} alt="" className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-text-faint">
            <PackageX size={40} />
          </div>
        )}
      </div>

      <div className="mt-6 flex flex-col gap-2">
        <span className="w-fit rounded-full border border-accent-soft-border bg-accent-soft px-3 py-1 text-xs font-semibold text-accent">
          {coupon.category}
        </span>
        <h1 className="font-display text-3xl font-semibold text-text">{coupon.title}</h1>
        <p className="text-sm text-text-faint">
          Valid {formatDate(coupon.startDate)} – {formatDate(coupon.endDate)}
        </p>
      </div>

      <p className="mt-4 text-text-muted">{coupon.description}</p>

      <Card className="mt-6">
        <CardContent className="flex flex-col gap-4 pt-5">
          <div className="flex items-center justify-between">
            <span className="font-display text-2xl font-semibold text-text">
              {formatPrice(coupon.price)}
            </span>
            <span className="text-sm text-text-muted">
              {soldOut ? 'Sold out' : `${coupon.amount} left`}
            </span>
          </div>

          {purchase.isSuccess ? (
            <p className="flex items-center gap-2 text-sm font-medium text-success">
              <CheckCircle2 size={18} />
              Purchased! Find it in your customer dashboard.
            </p>
          ) : !token ? (
            <LinkButton to={`/login?from=${from}`}>Log in to purchase</LinkButton>
          ) : role !== 'CUSTOMER' ? (
            <p className="text-sm text-text-muted">
              Only customer accounts can purchase coupons.
            </p>
          ) : (
            <Button
              onClick={() => purchase.mutate()}
              disabled={soldOut || purchase.isPending}
            >
              {purchase.isPending
                ? 'Purchasing…'
                : soldOut
                  ? 'Sold out'
                  : `Purchase for ${formatPrice(coupon.price)}`}
            </Button>
          )}

          {purchaseError && (
            <p role="alert" className="text-sm text-danger">
              {purchaseError}
            </p>
          )}
        </CardContent>
      </Card>

      <Link
        to="/marketplace"
        className="mt-6 inline-block text-sm text-text-muted hover:text-text"
      >
        ← Back to the marketplace
      </Link>
    </div>
  )
}
