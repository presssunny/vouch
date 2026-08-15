import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ImageOff } from 'lucide-react'
import type { CouponDto } from '@/api/types'
import { Card } from '@/components/ui/Card'
import { formatDate, formatPrice } from '@/lib/format'

interface CouponCardProps {
  coupon: CouponDto
  /** Set by the customer dashboard's "My Coupons" tab for a coupon that's
   *  also in the expiring-coupons response (expires within a week) - the
   *  marketplace and "Discover" grids never pass this, since it only
   *  means something for a coupon the customer already owns. */
  expiringSoon?: boolean
}

/** A grid tile in the marketplace catalog. `image` is optional and, being
 *  a plain URL a company typed in, arbitrary - a fixed-aspect box plus an
 *  onError fallback keeps a broken/missing image from either leaving a
 *  gap or jumping the grid once it fails to load. */
export function CouponCard({ coupon, expiringSoon }: CouponCardProps) {
  const [imageFailed, setImageFailed] = useState(false)
  const showImage = coupon.image && !imageFailed

  return (
    <Link to={`/coupons/${coupon.id}`} className="group block">
      <Card className="flex h-full flex-col overflow-hidden transition-shadow group-hover:shadow-token-md">
        <div className="relative aspect-[4/3] w-full bg-surface-alt">
          {showImage ? (
            <img
              src={coupon.image}
              alt=""
              className="h-full w-full object-cover"
              onError={() => setImageFailed(true)}
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-text-faint">
              <ImageOff size={28} />
            </div>
          )}
          <span className="absolute left-2 top-2 rounded-full border border-accent-soft-border bg-accent-soft px-2 py-0.5 text-xs font-semibold text-accent">
            {coupon.category}
          </span>
          {expiringSoon && (
            <span className="absolute right-2 top-2 rounded-full border border-warning/30 bg-warning-soft px-2 py-0.5 text-xs font-semibold text-warning">
              Expiring soon
            </span>
          )}
        </div>

        <div className="flex flex-1 flex-col gap-1.5 p-4">
          <h3 className="font-display line-clamp-1 font-semibold text-text">
            {coupon.title}
          </h3>
          <p className="line-clamp-2 flex-1 text-sm text-text-muted">
            {coupon.description}
          </p>
          <div className="mt-2 flex items-center justify-between">
            <span className="font-display text-lg font-semibold text-text">
              {formatPrice(coupon.price)}
            </span>
            <span className="text-xs text-text-faint">
              Ends {formatDate(coupon.endDate)}
            </span>
          </div>
        </div>
      </Card>
    </Link>
  )
}
