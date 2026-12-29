import { RotateCcw } from 'lucide-react'
import { CATEGORIES, STATUSES } from '../utils/constants'

export default function FilterBar({
  type,
  category,
  status,
  sort,
  onFilterChange,
  onClearAll,
  hasActiveFilters,
}) {
  return (
    <div className="rounded-2xl border border-[#E4E4E7] bg-[#FAFAFA] p-4 sm:p-5">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {/* Report Type */}
        <div>
          <label
            htmlFor="filter-type"
            className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#71717A]"
          >
            Report Type
          </label>
          <select
            id="filter-type"
            value={type}
            onChange={(e) => onFilterChange('type', e.target.value)}
            className="w-full rounded-xl border border-[#E4E4E7] bg-white px-3 py-2.5 text-sm text-[#18181B] transition-colors focus:border-[#7C3AED] focus:outline-none focus:ring-2 focus:ring-[#F5F3FF]"
          >
            <option value="">All Items</option>
            <option value="Lost">Lost</option>
            <option value="Found">Found</option>
          </select>
        </div>

        {/* Category */}
        <div>
          <label
            htmlFor="filter-category"
            className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#71717A]"
          >
            Category
          </label>
          <select
            id="filter-category"
            value={category}
            onChange={(e) => onFilterChange('category', e.target.value)}
            className="w-full rounded-xl border border-[#E4E4E7] bg-white px-3 py-2.5 text-sm text-[#18181B] transition-colors focus:border-[#7C3AED] focus:outline-none focus:ring-2 focus:ring-[#F5F3FF]"
          >
            <option value="">All Categories</option>
            {CATEGORIES.map((cat) => (
              <option key={cat.name} value={cat.name}>
                {cat.label}
              </option>
            ))}
          </select>
        </div>

        {/* Status */}
        <div>
          <label
            htmlFor="filter-status"
            className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#71717A]"
          >
            Status
          </label>
          <select
            id="filter-status"
            value={status}
            onChange={(e) => onFilterChange('status', e.target.value)}
            className="w-full rounded-xl border border-[#E4E4E7] bg-white px-3 py-2.5 text-sm text-[#18181B] transition-colors focus:border-[#7C3AED] focus:outline-none focus:ring-2 focus:ring-[#F5F3FF]"
          >
            <option value="">All Statuses</option>
            {STATUSES.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        </div>

        {/* Sort */}
        <div>
          <label
            htmlFor="filter-sort"
            className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#71717A]"
          >
            Sort By
          </label>
          <select
            id="filter-sort"
            value={sort}
            onChange={(e) => onFilterChange('sort', e.target.value)}
            className="w-full rounded-xl border border-[#E4E4E7] bg-white px-3 py-2.5 text-sm text-[#18181B] transition-colors focus:border-[#7C3AED] focus:outline-none focus:ring-2 focus:ring-[#F5F3FF]"
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
          </select>
        </div>

        {/* Reset */}
        <div className="flex items-end">
          <button
            type="button"
            onClick={onClearAll}
            disabled={!hasActiveFilters}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#E4E4E7] bg-white px-4 py-2.5 text-sm font-medium text-[#18181B] transition-colors hover:bg-[#F5F3FF] hover:text-[#5B21B6] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RotateCcw className="h-4 w-4" />
            Clear Filters
          </button>
        </div>
      </div>
    </div>
  )
}
