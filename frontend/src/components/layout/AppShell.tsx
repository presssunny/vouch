import type { ReactNode } from 'react'
import { Toaster } from 'sonner'
import { Navbar } from './Navbar'

/** Shared page frame: sticky Navbar (auth-aware on its own - see Navbar)
 *  + full-height content area. Dashboards that need a role sidebar wrap
 *  their own content with one inside `children` rather than baking it in
 *  here - Customer/public pages don't have a sidebar at all.
 *
 *  Toaster is mounted once, here, for the same reason - one place that
 *  every `toast.*()` call anywhere in the app renders into. Its colors
 *  are pinned to this app's own design tokens (bg-surface/text/border,
 *  same as Card) via classNames rather than sonner's `theme` prop -
 *  those tokens already flip with the `.dark` class on <html>, so this
 *  stays correct in both themes without needing to plumb the current
 *  theme down from useTheme() (which has no shared store - see
 *  ThemeToggle - so a second independent call here could go stale). */
export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">{children}</main>
      <Toaster
        position="bottom-right"
        toastOptions={{
          classNames: {
            toast: 'bg-surface! text-text! border-border! shadow-token-md!',
            title: 'text-text!',
            description: 'text-text-muted!',
            success: 'border-success/30!',
            error: 'border-danger/30!',
          },
        }}
      />
    </div>
  )
}
