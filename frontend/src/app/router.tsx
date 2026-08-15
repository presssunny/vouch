import { createBrowserRouter } from 'react-router-dom'
import { RootLayout } from '@/components/layout/RootLayout'
import { LandingPage } from '@/features/landing/LandingPage'
import { LoginPage } from '@/features/auth/LoginPage'
import { RegisterCompanyPage } from '@/features/auth/RegisterCompanyPage'
import { RegisterCustomerPage } from '@/features/auth/RegisterCustomerPage'
import { RequireRole } from '@/features/auth/RequireRole'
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

      // Public marketplace - built in the next commit. Purchase actions
      // inside it still require a CUSTOMER token; the browse/detail
      // screens themselves do not.
      { path: '/marketplace', element: <ComingSoonPage title="Marketplace" /> },
      { path: '/coupons/:uuid', element: <ComingSoonPage title="Coupon details" /> },

      {
        path: '/customer',
        element: (
          <RequireRole role="CUSTOMER">
            <ComingSoonPage title="Customer dashboard" />
          </RequireRole>
        ),
      },
      {
        path: '/company',
        element: (
          <RequireRole role="COMPANY">
            <ComingSoonPage title="Company dashboard" />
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
