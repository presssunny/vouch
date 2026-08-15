import { Ticket } from 'lucide-react'
import { AppShell } from '@/components/layout/AppShell'
import { AuroraBackground } from '@/components/effects/AuroraBackground'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { EmptyState } from '@/components/ui/EmptyState'
import { ErrorState } from '@/components/ui/ErrorState'
import { Input } from '@/components/ui/Input'
import { Skeleton } from '@/components/ui/Skeleton'

/**
 * Temporary design-system preview - stands in for real routes until
 * react-router lands (task: authentication and role-based routing), so
 * every primitive built so far has somewhere to be seen and reviewed.
 */
function App() {
  return (
    <AppShell
      navActions={
        <>
          <Button variant="ghost" size="sm">
            Log in
          </Button>
          <Button size="sm">Sign up</Button>
        </>
      }
    >
      <section className="relative overflow-hidden px-4 py-24 sm:px-6 lg:px-8">
        <AuroraBackground />
        <div className="relative mx-auto max-w-3xl text-center">
          <h1 className="text-4xl font-semibold tracking-tight text-text sm:text-5xl">
            Design system preview
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-text-muted">
            Real routes replace this page next. Everything below exists to sanity-check
            the tokens, primitives, and one effect in both themes before the real screens
            are built on top of them.
          </p>
        </div>
      </section>

      <section className="mx-auto grid max-w-5xl gap-6 px-4 pb-24 sm:px-6 lg:grid-cols-2 lg:px-8">
        <Card>
          <CardHeader>
            <CardTitle>Buttons</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-3">
            <Button variant="primary">Primary</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="outline">Outline</Button>
            <Button variant="ghost">Ghost</Button>
            <Button variant="danger">Danger</Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Form field</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <Input label="Email" placeholder="you@example.com" />
            <Input
              label="Password"
              type="password"
              error="password must be at least 8 characters"
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Loading</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
            <Skeleton className="h-24 w-full" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>States</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <EmptyState
              icon={<Ticket size={28} />}
              title="No coupons yet"
              description="This company hasn't published any coupons."
            />
            <ErrorState description="Couldn't reach the server. Check your connection and try again." />
          </CardContent>
        </Card>
      </section>
    </AppShell>
  )
}

export default App
