import type { ReactNode } from 'react'
import { Navbar } from './Navbar'

/** Shared page frame: sticky Navbar (auth-aware on its own - see Navbar)
 *  + full-height content area. Dashboards that need a role sidebar wrap
 *  their own content with one inside `children` rather than baking it in
 *  here - Customer/public pages don't have a sidebar at all. */
export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">{children}</main>
    </div>
  )
}
