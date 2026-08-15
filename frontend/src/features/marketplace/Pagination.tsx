import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import type { PageResponse } from '@/api/types'

interface PaginationProps {
  page: PageResponse<unknown>
  onPageChange: (zeroBasedPage: number) => void
}

/** `page.number` is 0-based (Spring Data Pageable) - only this component
 *  and the "Page N of M" label below need to know that; everything else
 *  passes the raw zero-based number through. */
export function Pagination({ page, onPageChange }: PaginationProps) {
  if (page.totalPages <= 1) return null

  return (
    <div className="flex items-center justify-center gap-3 pt-6">
      <Button
        variant="outline"
        size="sm"
        onClick={() => onPageChange(page.number - 1)}
        disabled={page.first}
      >
        <ChevronLeft size={16} />
        Previous
      </Button>
      <span className="text-sm text-text-muted">
        Page {page.number + 1} of {page.totalPages}
      </span>
      <Button
        variant="outline"
        size="sm"
        onClick={() => onPageChange(page.number + 1)}
        disabled={page.last}
      >
        Next
        <ChevronRight size={16} />
      </Button>
    </div>
  )
}
