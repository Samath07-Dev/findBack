import { useCallback, useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { AlertCircle, ChevronLeft, ChevronRight } from 'lucide-react'
import { fetchItems } from '../services/api'
import SearchBar from '../components/SearchBar'
import FilterBar from '../components/FilterBar'
import ItemCard from '../components/ItemCard'
import SkeletonCard from '../components/SkeletonCard'
import EmptyState from '../components/EmptyState'

export default function BrowseItems() {
  const [searchParams, setSearchParams] = useSearchParams()

  const activeSearch = searchParams.get('search') || ''
  const activeType = searchParams.get('type') || ''
  const activeCategory = searchParams.get('category') || ''
  const activeStatus = searchParams.get('status') || ''
  const activeSort = searchParams.get('sort') || 'newest'
  const activePage = Math.max(Number(searchParams.get('page')) || 1, 1)

  const [searchInput, setSearchInput] = useState(activeSearch)
  const [items, setItems] = useState([])
  const [total, setTotal] = useState(0)
  const [totalPages, setTotalPages] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    setSearchInput(activeSearch)
  }, [activeSearch])

  const updateParams = useCallback(
    (updates) => {
      const next = new URLSearchParams(searchParams)
      Object.entries(updates).forEach(([key, value]) => {
        if (value === undefined || value === null || value === '' || (key === 'sort' && value === 'newest') || (key === 'page' && value === 1)) {
          next.delete(key)
        } else {
          next.set(key, String(value))
        }
      })
      setSearchParams(next)
    },
    [searchParams, setSearchParams]
  )

  useEffect(() => {
    let cancelled = false

    async function load() {
      setLoading(true)
      setError('')
      try {
        const data = await fetchItems({
          search: activeSearch,
          type: activeType,
          category: activeCategory,
          status: activeStatus,
          sort: activeSort,
          page: activePage,
          limit: 12,
        })
        if (!cancelled) {
          setItems(data.items || [])
          setTotal(data.total || 0)
          setTotalPages(data.total_pages || 1)
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || 'Unable to load listings.')
          setItems([])
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    load()
    return () => {
      cancelled = true
    }
  }, [activeSearch, activeType, activeCategory, activeStatus, activeSort, activePage])

  const hasActiveFilters = Boolean(
    activeSearch || activeType || activeCategory || activeStatus || activeSort !== 'newest'
  )

  const handleClearAll = () => {
    setSearchInput('')
    setSearchParams({})
  }

  return (
    <div className="bg-white py-10 sm:py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Heading */}
        <div className="max-w-2xl">
          <h1 className="text-3xl font-bold tracking-tight text-[#18181B] sm:text-4xl">
            Explore Lost &amp; Found Items
          </h1>
          <p className="mt-2 text-base text-[#71717A]">
            Search through reported belongings and help reconnect people with their items.
          </p>
        </div>

        {/* Search + Filters */}
        <div className="mt-8 space-y-4">
          <SearchBar
            value={searchInput}
            onChange={setSearchInput}
            onSubmit={(val) => updateParams({ search: val.trim(), page: 1 })}
            onClear={() => {
              setSearchInput('')
              updateParams({ search: '', page: 1 })
            }}
            placeholder="Search by item name, description, location, or category..."
            buttonLabel="Search"
          />

          <FilterBar
            type={activeType}
            category={activeCategory}
            status={activeStatus}
            sort={activeSort}
            hasActiveFilters={hasActiveFilters}
            onFilterChange={(key, value) => updateParams({ [key]: value, page: 1 })}
            onClearAll={handleClearAll}
          />
        </div>

        {/* Result summary */}
        <div className="mt-6 flex items-center justify-between text-sm text-[#71717A]">
          <p>
            {loading ? (
              'Loading reports...'
            ) : (
              <>
                Showing <span className="font-semibold text-[#18181B]">{items.length}</span> of{' '}
                <span className="font-semibold text-[#18181B]">{total}</span>{' '}
                {total === 1 ? 'report' : 'reports'}
              </>
            )}
          </p>
          {activeSearch && (
            <span className="rounded-full bg-[#F5F3FF] px-3 py-1 text-xs font-medium text-[#5B21B6]">
              Query: &ldquo;{activeSearch}&rdquo;
            </span>
          )}
        </div>

        {/* Error state */}
        {error && (
          <div className="mt-6 flex items-center gap-3 rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-4 py-3.5 text-sm text-[#991B1B]">
            <AlertCircle className="h-5 w-5 shrink-0 text-[#DC2626]" />
            <span>{error}</span>
          </div>
        )}

        {/* Listings grid */}
        <div className="mt-6">
          {loading ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, idx) => (
                <SkeletonCard key={idx} />
              ))}
            </div>
          ) : items.length > 0 ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((item) => (
                <ItemCard key={item.id} item={item} />
              ))}
            </div>
          ) : (
            <EmptyState
              title="No items found."
              description="Try changing your search or filters."
              actionLabel={hasActiveFilters ? 'Clear Filters' : undefined}
              onAction={hasActiveFilters ? handleClearAll : undefined}
            />
          )}
        </div>

        {/* Pagination */}
        {!loading && totalPages > 1 && (
          <div className="mt-10 flex items-center justify-center gap-3">
            <button
              type="button"
              disabled={activePage <= 1}
              onClick={() => updateParams({ page: activePage - 1 })}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#E4E4E7] bg-white px-4 py-2 text-sm font-medium text-[#18181B] transition-colors hover:bg-[#F5F3FF] hover:text-[#5B21B6] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" />
              Previous
            </button>
            <span className="text-sm font-medium text-[#71717A]">
              Page <span className="text-[#18181B]">{activePage}</span> of{' '}
              <span className="text-[#18181B]">{totalPages}</span>
            </span>
            <button
              type="button"
              disabled={activePage >= totalPages}
              onClick={() => updateParams({ page: activePage + 1 })}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#E4E4E7] bg-white px-4 py-2 text-sm font-medium text-[#18181B] transition-colors hover:bg-[#F5F3FF] hover:text-[#5B21B6] disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
