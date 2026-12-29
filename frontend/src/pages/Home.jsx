import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import {
  AlertCircle,
  ArrowRight,
  Backpack,
  BookOpen,
  CheckCircle2,
  ClipboardList,
  CreditCard,
  FileText,
  Headphones,
  KeyRound,
  MoreHorizontal,
  Package,
  Search,
  Shirt,
  Smartphone,
  Sparkles,
  Users,
  Wallet,
  Watch,
} from 'lucide-react'
import { fetchItems, fetchStats } from '../services/api'
import SearchBar from '../components/SearchBar'
import StatsCard from '../components/StatsCard'
import ItemCard from '../components/ItemCard'
import CategoryCard from '../components/CategoryCard'
import SkeletonCard from '../components/SkeletonCard'
import EmptyState from '../components/EmptyState'
import { CATEGORIES } from '../utils/constants'

const CATEGORY_ICON_MAP = {
  Electronics: Smartphone,
  Wallets: Wallet,
  'Documents & ID Cards': FileText,
  Bags: Backpack,
  Keys: KeyRound,
  Accessories: Watch,
  Clothing: Shirt,
  Books: BookOpen,
  'Personal Items': Package,
  Other: MoreHorizontal,
}

const HOME_CATEGORIES = CATEGORIES.filter((c) => c.name !== 'Personal Items')

const STEPS = [
  {
    number: '01',
    title: 'Report an Item',
    description:
      'Submit details and a photograph of your lost or found belongings in under a minute.',
    icon: ClipboardList,
  },
  {
    number: '02',
    title: 'Search and Connect',
    description:
      'Browse listings with instant keyword search and filters to spot matching items.',
    icon: Search,
  },
  {
    number: '03',
    title: 'Reunite',
    description:
      'Contact the person who reported the item directly and arrange its safe return.',
    icon: Users,
  },
]

export default function Home() {
  const [searchQuery, setSearchQuery] = useState('')
  const [stats, setStats] = useState({
    total_items: 0,
    lost_items: 0,
    found_items: 0,
    returned_items: 0,
  })
  const [statsLoading, setStatsLoading] = useState(true)
  const [recentItems, setRecentItems] = useState([])
  const [itemsLoading, setItemsLoading] = useState(true)
  const [error, setError] = useState('')

  const navigate = useNavigate()
  const location = useLocation()

  useEffect(() => {
    if (location.hash === '#how-it-works') {
      const el = document.getElementById('how-it-works')
      if (el) {
        setTimeout(() => el.scrollIntoView({ behavior: 'smooth' }), 100)
      }
    }
  }, [location.hash])

  useEffect(() => {
    let active = true

    async function loadHomeData() {
      setStatsLoading(true)
      setItemsLoading(true)
      setError('')

      const [statsResult, itemsResult] = await Promise.allSettled([
        fetchStats(),
        fetchItems({ limit: 6, sort: 'newest', page: 1 }),
      ])

      if (!active) return

      if (statsResult.status === 'fulfilled') {
        setStats(statsResult.value)
      } else {
        setError(statsResult.reason?.message || 'Unable to load platform statistics.')
      }
      setStatsLoading(false)

      if (itemsResult.status === 'fulfilled') {
        setRecentItems(itemsResult.value.items || [])
      } else {
        setError(itemsResult.reason?.message || 'Unable to load recent items.')
      }
      setItemsLoading(false)
    }

    loadHomeData()
    return () => {
      active = false
    }
  }, [])

  const handleSearch = (query) => {
    const trimmed = query.trim()
    navigate(trimmed ? `/browse?search=${encodeURIComponent(trimmed)}` : '/browse')
  }

  return (
    <div className="bg-white">
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-[#E4E4E7] bg-[#FAFAFA]">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            {/* Left Copy */}
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#DDD6FE] bg-[#F5F3FF] px-3.5 py-1.5 text-xs font-semibold text-[#5B21B6]">
                <Sparkles className="h-3.5 w-3.5" />
                Public Lost &amp; Found Platform • No Login Required
              </div>

              <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-[#18181B] sm:text-5xl lg:text-[3.4rem] lg:leading-[1.1]">
                Lost Something? Let&apos;s{' '}
                <span className="text-[#7C3AED]">Find It Back</span>.
              </h1>

              <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#71717A] sm:text-lg">
                Whether you&apos;ve lost something valuable or found someone else&apos;s
                belongings, FindBack helps reconnect people with the things that matter.
              </p>

              {/* CTA Buttons */}
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Link
                  to="/report?type=Lost"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#7C3AED] px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#5B21B6]"
                >
                  Report Lost Item
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/report?type=Found"
                  className="inline-flex items-center gap-2 rounded-xl border border-[#DDD6FE] bg-white px-6 py-3 text-sm font-semibold text-[#5B21B6] transition-colors hover:bg-[#F5F3FF]"
                >
                  Report Found Item
                </Link>
              </div>

              {/* Search */}
              <div className="mt-8 max-w-xl">
                <SearchBar
                  value={searchQuery}
                  onChange={setSearchQuery}
                  onSubmit={handleSearch}
                  onClear={() => setSearchQuery('')}
                  placeholder="Search for lost or found items..."
                  buttonLabel="Search"
                  size="lg"
                />
              </div>
            </div>

            {/* Right Minimal Belongings Visual */}
            <div className="lg:col-span-5">
              <div className="relative mx-auto max-w-md rounded-3xl border border-[#E4E4E7] bg-white p-6 shadow-sm">
                <div className="mb-4 flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#71717A]">
                    Common Personal Belongings
                  </span>
                  <span className="rounded-full bg-[#F5F3FF] px-2.5 py-0.5 text-xs font-semibold text-[#5B21B6]">
                    Live Listings
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3.5">
                  <div className="flex flex-col gap-3 rounded-2xl border border-[#E4E4E7] bg-[#FAFAFA] p-4 transition-colors hover:border-[#C4B5FD]">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F5F3FF] text-[#7C3AED]">
                      <CreditCard className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-[#18181B]">Wallet</p>
                      <p className="text-xs text-[#71717A]">Cards &amp; essentials</p>
                    </div>
                  </div>

                  <div className="flex flex-col gap-3 rounded-2xl border border-[#E4E4E7] bg-[#FAFAFA] p-4 transition-colors hover:border-[#C4B5FD]">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FEF2F2] text-[#DC2626]">
                      <KeyRound className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-[#18181B]">Keys</p>
                      <p className="text-xs text-[#71717A]">Home &amp; office sets</p>
                    </div>
                  </div>

                  <div className="flex flex-col gap-3 rounded-2xl border border-[#E4E4E7] bg-[#FAFAFA] p-4 transition-colors hover:border-[#C4B5FD]">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F0FDF4] text-[#16A34A]">
                      <Headphones className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-[#18181B]">Headphones</p>
                      <p className="text-xs text-[#71717A]">Audio gear</p>
                    </div>
                  </div>

                  <div className="flex flex-col gap-3 rounded-2xl border border-[#E4E4E7] bg-[#FAFAFA] p-4 transition-colors hover:border-[#C4B5FD]">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FFFBEB] text-[#D97706]">
                      <Backpack className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-[#18181B]">Backpack</p>
                      <p className="text-xs text-[#71717A]">Everyday bags</p>
                    </div>
                  </div>
                </div>

                <div className="mt-3.5 flex items-center gap-3 rounded-2xl border border-[#DDD6FE] bg-[#F5F3FF] p-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#7C3AED] text-white">
                    <Smartphone className="h-5 w-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-[#18181B]">Mobile Phone</p>
                    <p className="truncate text-xs text-[#5B21B6]">
                      Report quickly with photos &amp; location
                    </p>
                  </div>
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-[#7C3AED]" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Error banner if API unavailable */}
      {error && (
        <div className="mx-auto mt-6 max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-sm text-[#991B1B]">
            <AlertCircle className="h-5 w-5 shrink-0 text-[#DC2626]" />
            <span>{error}</span>
          </div>
        </div>
      )}

      {/* Dynamic Statistics */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatsCard
            label="Total Reports"
            value={stats.total_items}
            icon={Package}
            loading={statsLoading}
            tone="purple"
          />
          <StatsCard
            label="Lost Items"
            value={stats.lost_items}
            icon={AlertCircle}
            loading={statsLoading}
            tone="red"
          />
          <StatsCard
            label="Found Items"
            value={stats.found_items}
            icon={Search}
            loading={statsLoading}
            tone="amber"
          />
          <StatsCard
            label="Items Returned"
            value={stats.returned_items}
            icon={CheckCircle2}
            loading={statsLoading}
            tone="green"
          />
        </div>
      </section>

      {/* Recently Reported Items */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-[#18181B] sm:text-3xl">
              Recently Reported Items
            </h2>
            <p className="mt-1.5 text-sm text-[#71717A] sm:text-base">
              The latest lost and found reports shared by the community.
            </p>
          </div>
          <Link
            to="/browse"
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#E4E4E7] bg-white px-4 py-2.5 text-sm font-semibold text-[#18181B] transition-colors hover:border-[#C4B5FD] hover:bg-[#F5F3FF] hover:text-[#5B21B6]"
          >
            View All Items
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-8">
          {itemsLoading ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, idx) => (
                <SkeletonCard key={idx} />
              ))}
            </div>
          ) : recentItems.length > 0 ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {recentItems.map((item) => (
                <ItemCard key={item.id} item={item} />
              ))}
            </div>
          ) : (
            <EmptyState
              title="No reports yet"
              description="Be the first to report a lost or found item on FindBack."
              actionLabel="Report an Item"
              onAction={() => navigate('/report')}
            />
          )}
        </div>
      </section>

      {/* Browse by Category */}
      <section className="border-y border-[#E4E4E7] bg-[#FAFAFA] py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-bold tracking-tight text-[#18181B] sm:text-3xl">
              Browse by Category
            </h2>
            <p className="mt-1.5 text-sm text-[#71717A] sm:text-base">
              Quickly filter reports by the type of belonging you are looking for.
            </p>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3">
            {HOME_CATEGORIES.map((cat) => (
              <CategoryCard
                key={cat.name}
                name={cat.name}
                label={cat.label}
                short={cat.short}
                icon={CATEGORY_ICON_MAP[cat.name] || Package}
              />
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="mx-auto max-w-7xl scroll-mt-20 px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex rounded-full bg-[#F5F3FF] px-3 py-1 text-xs font-semibold text-[#5B21B6]">
            Simple Process
          </span>
          <h2 className="mt-3 text-2xl font-bold tracking-tight text-[#18181B] sm:text-3xl">
            How FindBack Works
          </h2>
          <p className="mt-2 text-sm text-[#71717A] sm:text-base">
            Three straightforward steps to reconnect owners with their belongings.
          </p>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {STEPS.map((step) => {
            const Icon = step.icon
            return (
              <div
                key={step.number}
                className="rounded-2xl border border-[#E4E4E7] bg-white p-6 shadow-xs transition-colors hover:border-[#DDD6FE]"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#F5F3FF] text-[#7C3AED]">
                    <Icon className="h-6 w-6" />
                  </div>
                  <span className="text-2xl font-bold text-[#E4E4E7]">{step.number}</span>
                </div>
                <h3 className="mt-5 text-lg font-semibold text-[#18181B]">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#71717A]">
                  {step.description}
                </p>
              </div>
            )
          })}
        </div>
      </section>
    </div>
  )
}
