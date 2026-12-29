import { useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { Menu, PackageSearch, PlusCircle, X } from 'lucide-react'

const NAV_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'Browse Items', to: '/browse' },
  { label: 'Report an Item', to: '/report' },
  { label: 'How It Works', to: '/#how-it-works', isHash: true },
  { label: 'About', to: '/about' },
]

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const location = useLocation()
  const navigate = useNavigate()

  const handleHowItWorksClick = (e) => {
    e.preventDefault()
    setMobileOpen(false)
    if (location.pathname === '/') {
      const el = document.getElementById('how-it-works')
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' })
        return
      }
    }
    navigate('/#how-it-works')
  }

  return (
    <header className="sticky top-0 z-40 border-b border-[#E4E4E7] bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <Link
          to="/"
          onClick={() => setMobileOpen(false)}
          className="flex items-center gap-2.5 group"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#7C3AED] text-white shadow-sm transition-colors group-hover:bg-[#5B21B6]">
            <PackageSearch className="h-5 w-5" />
          </div>
          <div className="flex flex-col leading-tight">
            <span className="text-lg font-bold tracking-tight text-[#18181B]">
              Find<span className="text-[#7C3AED]">Back</span>
            </span>
            <span className="text-[11px] font-medium text-[#71717A]">
              Lost &amp; Found Platform
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-1 md:flex" aria-label="Main navigation">
          {NAV_LINKS.map((link) =>
            link.isHash ? (
              <a
                key={link.label}
                href={link.to}
                onClick={handleHowItWorksClick}
                className="rounded-lg px-3.5 py-2 text-sm font-medium text-[#71717A] transition-colors hover:bg-[#F5F3FF] hover:text-[#5B21B6]"
              >
                {link.label}
              </a>
            ) : (
              <NavLink
                key={link.label}
                to={link.to}
                end={link.to === '/'}
                className={({ isActive }) =>
                  `rounded-lg px-3.5 py-2 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-[#F5F3FF] text-[#5B21B6]'
                      : 'text-[#71717A] hover:bg-[#F5F3FF] hover:text-[#5B21B6]'
                  }`
                }
              >
                {link.label}
              </NavLink>
            )
          )}
        </nav>

        {/* Desktop CTA */}
        <div className="hidden md:flex items-center">
          <Link
            to="/report"
            className="inline-flex items-center gap-2 rounded-xl bg-[#7C3AED] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#5B21B6]"
          >
            <PlusCircle className="h-4 w-4" />
            Report Item
          </Link>
        </div>

        {/* Mobile Hamburger */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileOpen}
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#E4E4E7] text-[#18181B] transition-colors hover:bg-[#FAFAFA] md:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Dropdown */}
      {mobileOpen && (
        <div className="border-t border-[#E4E4E7] bg-white px-4 pb-5 pt-3 shadow-lg md:hidden">
          <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
            {NAV_LINKS.map((link) =>
              link.isHash ? (
                <a
                  key={link.label}
                  href={link.to}
                  onClick={handleHowItWorksClick}
                  className="rounded-lg px-3.5 py-2.5 text-sm font-medium text-[#71717A] transition-colors hover:bg-[#F5F3FF] hover:text-[#5B21B6]"
                >
                  {link.label}
                </a>
              ) : (
                <NavLink
                  key={link.label}
                  to={link.to}
                  end={link.to === '/'}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `rounded-lg px-3.5 py-2.5 text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-[#F5F3FF] text-[#5B21B6]'
                        : 'text-[#71717A] hover:bg-[#F5F3FF] hover:text-[#5B21B6]'
                    }`
                  }
                >
                  {link.label}
                </NavLink>
              )
            )}
            <Link
              to="/report"
              onClick={() => setMobileOpen(false)}
              className="mt-2 inline-flex items-center justify-center gap-2 rounded-xl bg-[#7C3AED] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#5B21B6]"
            >
              <PlusCircle className="h-4 w-4" />
              Report Item
            </Link>
          </nav>
        </div>
      )}
    </header>
  )
}
