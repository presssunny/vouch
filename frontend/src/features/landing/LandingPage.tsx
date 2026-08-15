import { AuroraBackground } from '@/components/effects/AuroraBackground'
import { LinkButton } from '@/components/ui/Button'

/**
 * The real landing page starts here - hero + CTAs. Featured coupons and
 * the rest of the marketing content land in the marketplace commit; this
 * commit's job is routing/auth, and the hero is what makes "/" a real
 * destination instead of a placeholder in the meantime.
 */
export function LandingPage() {
  return (
    <div className="relative overflow-hidden">
      <AuroraBackground />
      <div className="relative mx-auto flex max-w-3xl flex-col items-center gap-6 px-4 py-28 text-center sm:px-6 lg:px-8">
        <span className="rounded-full border border-accent-soft-border bg-accent-soft px-3 py-1 text-xs font-semibold uppercase tracking-wide text-accent">
          Real deals, real savings
        </span>
        <h1 className="text-4xl font-semibold tracking-tight text-text sm:text-5xl">
          Find the deal, skip the hunt
        </h1>
        <p className="max-w-xl text-lg text-text-muted">
          Vouch is a marketplace of coupons from real companies - browse, compare, and
          claim a deal in a couple of clicks.
        </p>
        <div className="mt-2 flex flex-wrap items-center justify-center gap-3">
          <LinkButton to="/marketplace" size="lg">
            Browse the marketplace
          </LinkButton>
          <LinkButton to="/register/company" size="lg" variant="outline">
            List your company
          </LinkButton>
        </div>
      </div>
    </div>
  )
}
