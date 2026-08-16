import { createBrowserRouter } from 'react-router-dom'
import { RootLayout } from '@/components/layout/RootLayout'
import { LandingPage } from '@/features/landing/LandingPage'
import { LoginPage } from '@/features/auth/LoginPage'
import { RegisterCompanyPage } from '@/features/auth/RegisterCompanyPage'
import { RegisterCustomerPage } from '@/features/auth/RegisterCustomerPage'
import { RequireRole } from '@/features/auth/RequireRole'
import { MarketplacePage } from '@/features/marketplace/MarketplacePage'
import { CouponDetailsPage } from '@/features/marketplace/CouponDetailsPage'
import { CustomerDashboardPage } from '@/features/customer/CustomerDashboardPage'
import { CompanyDashboardPage } from '@/features/company/CompanyDashboardPage'
import { ComingSoonPage } from '@/pages/ComingSoonPage'
import { ForbiddenPage } from '@/pages/ForbiddenPage'
import { NotFoundPage } from '@/pages/NotFoundPage'

export const router = createBrowserRouter([
  {
    element: <RootLayout />,
    children: [
      { path: '/', element: <LandingPage /> },
      { path: '/login', element: <LoginPage /> },
      { path: '/register/company', element: <RegisterCompanyPage /> },
      { path: '/register/customer', element: <RegisterCustomerPage /> },

      // Public marketplace - browse/detail screens need no auth; the
      // purchase button inside CouponDetailsPage is what gates on a
      // CUSTOMER token, not the route itself.
      { path: '/marketplace', element: <MarketplacePage /> },
      { path: '/coupons/:uuid', element: <CouponDetailsPage /> },

      {
        path: '/customer',
        element: (
          <RequireRole role="CUSTOMER">
            <CustomerDashboardPage />
          </RequireRole>
        ),
      },
      {
        path: '/company',
        element: (
          <RequireRole role="COMPANY">
            <CompanyDashboardPage />
          </RequireRole>
        ),
      },
      {
        path: '/admin',
        element: (
          <RequireRole role="ADMIN">
            <ComingSoonPage title="Admin dashboard" />
          </RequireRole>
        ),
      },

      { path: '/403', element: <ForbiddenPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
])
