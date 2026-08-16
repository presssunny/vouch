import { useQuery } from '@tanstack/react-query'
import { Building2, Users } from 'lucide-react'
import { getAdminStats, listCompanies, listCustomers } from '@/api/admin'
import { queryKeys } from '@/api/queryKeys'
import { toDisplayMessage } from '@/api/problemDetail'
import type { CompanyDto, CustomerDto } from '@/api/types'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { EmptyState } from '@/components/ui/EmptyState'
import { ErrorState } from '@/components/ui/ErrorState'
import { Skeleton } from '@/components/ui/Skeleton'
import { StatTile } from '@/components/ui/StatTile'
import { formatCompactNumber } from '@/lib/format'

/**
 * Read-only by design, matching AdminController's own scope comment:
 * list every company/customer and a system-wide count, nothing else.
 * Suspend/delete-style actions aren't in this commit because they aren't
 * in the backend either - there's no status field on Company/Customer to
 * act on yet, so a working button here would have nothing real to call.
 */
export function AdminDashboardPage() {
  const stats = useQuery({ queryKey: queryKeys.adminStats(), queryFn: getAdminStats })

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col gap-2">
        <h1 className="font-display text-3xl font-semibold text-text">Admin dashboard</h1>
        <p className="text-text-muted">System-wide totals, companies, and customers.</p>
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
            label="Companies"
            value={formatCompactNumber(stats.data.totalCompanies)}
          />
          <StatTile
            label="Customers"
            value={formatCompactNumber(stats.data.totalCustomers)}
          />
          <StatTile
            label="Coupons"
            value={formatCompactNumber(stats.data.totalCoupons)}
          />
          <StatTile
            label="Purchases"
            value={formatCompactNumber(stats.data.totalPurchases)}
          />
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <CompaniesSection />
        <CustomersSection />
      </div>
    </div>
  )
}

function CompaniesSection() {
  const companies = useQuery({
    queryKey: queryKeys.adminCompanies(),
    queryFn: listCompanies,
  })

  return (
    <Card>
      <CardHeader>
        <CardTitle>Companies</CardTitle>
      </CardHeader>
      <CardContent>
        {companies.isPending ? (
          <Skeleton className="h-40 w-full" />
        ) : companies.isError ? (
          <ErrorState
            description={toDisplayMessage(companies.error)}
            onRetry={() => void companies.refetch()}
          />
        ) : companies.data.length === 0 ? (
          <EmptyState
            icon={<Building2 size={28} />}
            title="No companies registered yet"
          />
        ) : (
          <EntityTable
            rows={companies.data}
            getName={(company: CompanyDto) => company.name}
            getEmail={(company) => company.email}
          />
        )}
      </CardContent>
    </Card>
  )
}

function CustomersSection() {
  const customers = useQuery({
    queryKey: queryKeys.adminCustomers(),
    queryFn: listCustomers,
  })

  return (
    <Card>
      <CardHeader>
        <CardTitle>Customers</CardTitle>
      </CardHeader>
      <CardContent>
        {customers.isPending ? (
          <Skeleton className="h-40 w-full" />
        ) : customers.isError ? (
          <ErrorState
            description={toDisplayMessage(customers.error)}
            onRetry={() => void customers.refetch()}
          />
        ) : customers.data.length === 0 ? (
          <EmptyState icon={<Users size={28} />} title="No customers registered yet" />
        ) : (
          <EntityTable
            rows={customers.data}
            getName={(customer: CustomerDto) =>
              `${customer.firstName} ${customer.lastName}`
            }
            getEmail={(customer) => customer.email}
          />
        )}
      </CardContent>
    </Card>
  )
}

/** Both lists are just "name + email," CompanyDto and CustomerDto just
 *  don't agree on what "name" means (a single field vs. first/last) -
 *  the two getName callbacks above are the entire adapter needed, so one
 *  table implementation covers both instead of two near-duplicate ones. */
function EntityTable<T extends { id: string }>({
  rows,
  getName,
  getEmail,
}: {
  rows: T[]
  getName: (row: T) => string
  getEmail: (row: T) => string
}) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border text-left text-xs uppercase tracking-wide text-text-muted">
            <th className="pb-2 font-medium">Name</th>
            <th className="pb-2 font-medium">Email</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {rows.map((row) => (
            <tr key={row.id}>
              <td className="max-w-[12rem] truncate py-2 pr-4 text-text">
                {getName(row)}
              </td>
              <td className="max-w-[14rem] truncate py-2 text-text-muted">
                {getEmail(row)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
