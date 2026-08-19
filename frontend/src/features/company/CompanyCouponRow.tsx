import { useEffect, useState } from 'react'
import { Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { deleteCoupon, updateCouponQuantity } from '@/api/companyCoupons'
import { queryKeys } from '@/api/queryKeys'
import { toDisplayMessage } from '@/api/problemDetail'
import type { CouponDto } from '@/api/types'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { formatDate, formatPrice } from '@/lib/format'

/** One row in the company's coupon list - inline quantity edit (the only
 *  field the backend lets a company update post-creation, see
 *  companyCoupons.ts's updateCouponQuantity comment) plus delete.
 *  window.confirm for delete rather than a design-system confirm dialog:
 *  there's no Dialog component in this codebase yet and one destructive
 *  action doesn't justify building one. */
export function CompanyCouponRow({ coupon }: { coupon: CouponDto }) {
  const queryClient = useQueryClient()
  const [quantity, setQuantity] = useState(String(coupon.amount))
  const [rowError, setRowError] = useState<string | null>(null)

  // Resync the local draft whenever the server's amount changes - after
  // our own save below (query invalidation refetches it), or after a
  // customer purchase elsewhere decrements it while this list is open.
  useEffect(() => {
    setQuantity(String(coupon.amount))
  }, [coupon.amount])

  function invalidateAfterChange() {
    void queryClient.invalidateQueries({ queryKey: queryKeys.myCoupons() })
    void queryClient.invalidateQueries({ queryKey: queryKeys.companyStats() })
  }

  // Both mutations leave the row itself looking identical before/after a
  // successful save (the quantity input already shows the value the
  // company just typed; a deleted row just stops rendering once the list
  // refetches) - there's no other visible confirmation that the request
  // actually went through, so a toast is the only signal of success here,
  // not just a nice-to-have on top of one.
  const updateQuantity = useMutation({
    mutationFn: (nextAmount: number) => updateCouponQuantity(coupon.id, nextAmount),
    onSuccess: () => {
      invalidateAfterChange()
      toast.success('Quantity updated')
    },
    onError: (error) => setRowError(toDisplayMessage(error)),
  })

  const remove = useMutation({
    mutationFn: () => deleteCoupon(coupon.id),
    onSuccess: () => {
      invalidateAfterChange()
      toast.success('Coupon deleted')
    },
    onError: (error) => setRowError(toDisplayMessage(error)),
  })

  const parsedQuantity = Number(quantity)
  const quantityValid = Number.isInteger(parsedQuantity) && parsedQuantity >= 0
  const quantityChanged = quantityValid && parsedQuantity !== coupon.amount

  function handleDelete() {
    if (window.confirm(`Delete "${coupon.title}"? This can't be undone.`)) {
      setRowError(null)
      remove.mutate()
    }
  }

  return (
    <Card className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full border border-accent-soft-border bg-accent-soft px-2 py-0.5 text-xs font-semibold text-accent">
            {coupon.category}
          </span>
          <h3 className="truncate font-display font-semibold text-text">
            {coupon.title}
          </h3>
        </div>
        <p className="mt-1 text-sm text-text-muted">
          {formatPrice(coupon.price)} · Valid until {formatDate(coupon.endDate)}
        </p>
        {rowError && (
          <p role="alert" className="mt-1 text-xs text-danger">
            {rowError}
          </p>
        )}
      </div>

      <div className="flex items-center gap-2">
        <Input
          type="number"
          min={0}
          step="1"
          value={quantity}
          onChange={(event) => setQuantity(event.target.value)}
          aria-label={`Quantity in stock for ${coupon.title}`}
          className="w-20"
        />
        <Button
          size="sm"
          variant="outline"
          disabled={!quantityChanged || updateQuantity.isPending}
          onClick={() => updateQuantity.mutate(parsedQuantity)}
        >
          Save
        </Button>
        <Button
          size="sm"
          variant="ghost"
          onClick={handleDelete}
          disabled={remove.isPending}
          aria-label={`Delete ${coupon.title}`}
        >
          <Trash2 size={16} />
        </Button>
      </div>
    </Card>
  )
}
