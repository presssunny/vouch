import type { ReactNode } from 'react'
import { Card } from './Card'

interface StatTileProps {
  label: string
  value: string
  icon?: ReactNode
}

/**
 * A single dashboard KPI - label + one number, nothing else. No delta or
 * trend sparkline: both Company and Admin stats endpoints return a live
 * snapshot with no historical series behind them, so there's nothing
 * honest to compare against yet (see CompanyStatsDto/AdminStatsDto - both
 * plain current totals, no time dimension).
 */
export function StatTile({ label, value, icon }: StatTileProps) {
  return (
    <Card className="flex flex-col gap-2 p-5">
      <div className="flex items-center justify-between text-text-muted">
        <span className="text-sm">{label}</span>
        {icon}
      </div>
      <p className="font-display text-3xl font-semibold text-text">{value}</p>
    </Card>
  )
}
