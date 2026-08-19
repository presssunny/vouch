import { createBrowserRouter } from 'react-router-dom'
import { RootLayout } from '@/components/layout/RootLayout'
import { LandingPage } from '@/features/landing/LandingPage'
import { RequireRole } from '@/features/auth/RequireRole'

// Every route below LandingPage is loaded via the `lazy` route property
// (React Router v7's official code-splitting mechanism - see
// reactrouter.com/start/data/route-object#lazy) instead of a static
// import. Each one used to be pulled into the single main JS chunk
// regardless of which page the visitor actually landed on; splitting
// them out is what took that chunk from ~713KB to a set of per-route
// chunks under Vite's 500KB warning threshold, without changing what
// any of them render. LandingPage stays a static import - it's small,
// and it's the one route almost every visit hits first, so lazy-loading
// it would only add a network round trip with nothing to save.
//
// RequireRole itself stays a static import too (it's a few lines) and
// wraps the lazily-loaded page component from inside the `lazy`
// callback, rather than the route element in router config. That does
// NOT skip the download for a visitor who'll just get redirected -
// React Router resolves a route's `lazy()` before rendering anything
// for it, so e.g. an unauthenticated hit on /customer still fetches
// CustomerDashboardPage's chunk, and only then does RequireRole (now
// rendered) redirect to /login. Confirmed by watching the network panel
// on exactly that request, not assumed. Wrapping RequireRole here still
// matters - it's what keeps the redirect logic co-located with each
// route instead of duplicated across three `lazy` callbacks - it's just
// not a download-avoidance optimization.
export const router = createBrowserRouter([
  {
    element: <RootLayout />,
    children: [
      { path: '/', element: <LandingPage /> },
      {
        path: '/login',
        lazy: async () => {
          const { LoginPage } = await import('@/features/auth/LoginPage')
          return { Component: LoginPage }
        },
      },
      {
        path: '/register/company',
        lazy: async () => {
          const { RegisterCompanyPage } =
            await import('@/features/auth/RegisterCompanyPage')
          return { Component: RegisterCompanyPage }
        },
      },
      {
        path: '/register/customer',
        lazy: async () => {
          const { RegisterCustomerPage } =
            await import('@/features/auth/RegisterCustomerPage')
          return { Component: RegisterCustomerPage }
        },
      },

      // Public marketplace - browse/detail screens need no auth; the
      // purchase button inside CouponDetailsPage is what gates on a
      // CUSTOMER token, not the route itself.
      {
        path: '/marketplace',
        lazy: async () => {
          const { MarketplacePage } =
            await import('@/features/marketplace/MarketplacePage')
          return { Component: MarketplacePage }
        },
      },
      {
        path: '/coupons/:uuid',
        lazy: async () => {
          const { CouponDetailsPage } =
            await import('@/features/marketplace/CouponDetailsPage')
          return { Component: CouponDetailsPage }
        },
      },

      {
        path: '/customer',
        lazy: async () => {
          const { CustomerDashboardPage } =
            await import('@/features/customer/CustomerDashboardPage')
          return {
            Component: () => (
              <RequireRole role="CUSTOMER">
                <CustomerDashboardPage />
              </RequireRole>
            ),
          }
        },
      },
      {
        path: '/company',
        lazy: async () => {
          const { CompanyDashboardPage } =
            await import('@/features/company/CompanyDashboardPage')
          return {
            Component: () => (
              <RequireRole role="COMPANY">
                <CompanyDashboardPage />
              </RequireRole>
            ),
          }
        },
      },
      {
        path: '/admin',
        lazy: async () => {
          const { AdminDashboardPage } =
            await import('@/features/admin/AdminDashboardPage')
          return {
            Component: () => (
              <RequireRole role="ADMIN">
                <AdminDashboardPage />
              </RequireRole>
            ),
          }
        },
      },

      {
        path: '/403',
        lazy: async () => {
          const { ForbiddenPage } = await import('@/pages/ForbiddenPage')
          return { Component: ForbiddenPage }
        },
      },
      {
        path: '*',
        lazy: async () => {
          const { NotFoundPage } = await import('@/pages/NotFoundPage')
          return { Component: NotFoundPage }
        },
      },
    ],
  },
])
