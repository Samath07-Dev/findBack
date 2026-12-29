import { Link } from 'react-router-dom'
import {
  ArrowRight,
  Building2,
  Bus,
  CheckCircle2,
  Compass,
  GraduationCap,
  HeartHandshake,
  Search,
  ShoppingBag,
  ShieldCheck,
  Trees,
  Utensils,
  Zap,
} from 'lucide-react'

const USE_CASES = [
  { label: 'Shopping Malls', icon: ShoppingBag },
  { label: 'Offices', icon: Building2 },
  { label: 'Restaurants', icon: Utensils },
  { label: 'Educational Institutions', icon: GraduationCap },
  { label: 'Public Transport', icon: Bus },
  { label: 'Parks & Gardens', icon: Trees },
  { label: 'Events & Gatherings', icon: Compass },
  { label: 'Public Places', icon: Search },
]

const BENEFITS = [
  {
    title: 'Zero Friction',
    description:
      'No account creation or login required. Anyone can publish a lost or found report in moments.',
    icon: Zap,
  },
  {
    title: 'Centralized Discovery',
    description:
      'Search and filter listings by keyword, report type, category, and current status in one place.',
    icon: Search,
  },
  {
    title: 'Direct Connection',
    description:
      'Contact reporters directly by email, phone, or WhatsApp when provided on a listing.',
    icon: HeartHandshake,
  },
  {
    title: 'Clear Status Tracking',
    description:
      'Listings track whether an item is Open, Claimed, or Returned so everyone stays informed.',
    icon: ShieldCheck,
  },
]

export default function About() {
  return (
    <div className="bg-white">
      {/* Header */}
      <section className="border-b border-[#E4E4E7] bg-[#FAFAFA] py-16">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <span className="inline-flex rounded-full border border-[#DDD6FE] bg-[#F5F3FF] px-3.5 py-1 text-xs font-semibold text-[#5B21B6]">
            About FindBack
          </span>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-[#18181B] sm:text-5xl">
            Making Lost Things <span className="text-[#7C3AED]">Found Again</span>.
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-[#71717A] sm:text-lg">
            FindBack is a public digital platform designed to connect people who lose
            personal belongings with people who find them — quickly, simply, and openly.
          </p>
        </div>
      </section>

      {/* Mission & Problem */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-2">
          <div className="rounded-2xl border border-[#E4E4E7] bg-white p-8 shadow-xs">
            <h2 className="text-xl font-bold text-[#18181B]">Our Mission</h2>
            <p className="mt-3 text-sm leading-relaxed text-[#71717A] sm:text-base">
              Our mission is to make reporting and discovering lost or found belongings
              effortless for everyone. By removing unnecessary barriers like registration,
              FindBack focuses purely on helping communities share accurate item details
              and return belongings to their rightful owners.
            </p>
          </div>

          <div className="rounded-2xl border border-[#E4E4E7] bg-white p-8 shadow-xs">
            <h2 className="text-xl font-bold text-[#18181B]">The Problem We Solve</h2>
            <p className="mt-3 text-sm leading-relaxed text-[#71717A] sm:text-base">
              Everyday items such as wallets, keys, phones, ID cards, and bags are often
              misplaced in busy public spaces. Without a single accessible place to post
              reports, owners and finders rarely cross paths. FindBack brings those reports
              together in one searchable platform.
            </p>
          </div>
        </div>
      </section>

      {/* Why Use FindBack */}
      <section className="border-y border-[#E4E4E7] bg-[#FAFAFA] py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-bold tracking-tight text-[#18181B] sm:text-3xl">
              Why Use FindBack
            </h2>
            <p className="mt-2 text-sm text-[#71717A] sm:text-base">
              Built with simplicity, clarity, and everyday practicality in mind.
            </p>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {BENEFITS.map((item) => {
              const Icon = item.icon
              return (
                <div
                  key={item.title}
                  className="rounded-2xl border border-[#E4E4E7] bg-white p-6 shadow-xs"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#F5F3FF] text-[#7C3AED]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-base font-semibold text-[#18181B]">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#71717A]">
                    {item.description}
                  </p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* Common Use Cases */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <h2 className="text-2xl font-bold tracking-tight text-[#18181B] sm:text-3xl">
            Where FindBack Helps
          </h2>
          <p className="mt-2 text-sm text-[#71717A] sm:text-base">
            Useful across everyday public environments and shared spaces.
          </p>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {USE_CASES.map((useCase) => {
            const Icon = useCase.icon
            return (
              <div
                key={useCase.label}
                className="flex items-center gap-3 rounded-2xl border border-[#E4E4E7] bg-white p-4"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F5F3FF] text-[#7C3AED]">
                  <Icon className="h-5 w-5" />
                </div>
                <span className="text-sm font-medium text-[#18181B]">{useCase.label}</span>
              </div>
            )
          })}
        </div>

        {/* How it works CTA */}
        <div className="mt-14 flex flex-col items-start justify-between gap-6 rounded-2xl border border-[#DDD6FE] bg-[#F5F3FF] p-8 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2 text-sm font-semibold text-[#5B21B6]">
              <CheckCircle2 className="h-4 w-4" />
              Ready to get started?
            </div>
            <h3 className="mt-2 text-xl font-bold text-[#18181B]">
              Browse current listings or submit a new report.
            </h3>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              to="/browse"
              className="inline-flex items-center gap-2 rounded-xl border border-[#DDD6FE] bg-white px-5 py-2.5 text-sm font-semibold text-[#5B21B6] transition-colors hover:bg-[#EDE9FE]"
            >
              Browse Items
            </Link>
            <Link
              to="/report"
              className="inline-flex items-center gap-2 rounded-xl bg-[#7C3AED] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#5B21B6]"
            >
              Report an Item
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
