import { Link } from 'react-router-dom'
import { Mail, MapPin, PackageSearch } from 'lucide-react'

export default function Footer() {
  const year = new Date().getFullYear()

  return (
    <footer className="border-t border-[#E4E4E7] bg-[#FAFAFA]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-4">
          {/* Brand */}
          <div className="md:col-span-2">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#7C3AED] text-white">
                <PackageSearch className="h-5 w-5" />
              </div>
              <div>
                <div className="text-lg font-bold tracking-tight text-[#18181B]">
                  Find<span className="text-[#7C3AED]">Back</span>
                </div>
                <div className="text-[11px] font-medium text-[#71717A]">
                  Lost &amp; Found Platform
                </div>
              </div>
            </Link>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-[#71717A]">
              A simple, public platform helping people report lost belongings, share
              found items, and reunite owners with what matters — no account required.
            </p>
          </div>

          {/* Navigation */}
          <div>
            <h3 className="text-sm font-semibold text-[#18181B]">Explore</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#71717A]">
              <li>
                <Link to="/" className="transition-colors hover:text-[#7C3AED]">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/browse" className="transition-colors hover:text-[#7C3AED]">
                  Browse Items
                </Link>
              </li>
              <li>
                <Link to="/report?type=Lost" className="transition-colors hover:text-[#7C3AED]">
                  Report Lost Item
                </Link>
              </li>
              <li>
                <Link to="/report?type=Found" className="transition-colors hover:text-[#7C3AED]">
                  Report Found Item
                </Link>
              </li>
              <li>
                <Link to="/about" className="transition-colors hover:text-[#7C3AED]">
                  About FindBack
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-sm font-semibold text-[#18181B]">General Inquiries</h3>
            <ul className="mt-4 space-y-3 text-sm text-[#71717A]">
              <li className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-[#7C3AED]" />
                <a
                  href="mailto:support@findback-demo.example"
                  className="transition-colors hover:text-[#7C3AED]"
                >
                  support@findback-demo.example
                </a>
              </li>
              <li className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-[#7C3AED]" />
                <span>Public Community Platform</span>
              </li>
            </ul>
            <p className="mt-4 text-xs leading-relaxed text-[#71717A]">
              Note: This demonstration platform does not require registration. Please avoid
              posting sensitive personal details publicly.
            </p>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-[#E4E4E7] pt-6 text-xs text-[#71717A] sm:flex-row">
          <p>&copy; {year} FindBack – Lost &amp; Found Platform. All rights reserved.</p>
          <p>Built with React, Flask &amp; SQLite.</p>
        </div>
      </div>
    </footer>
  )
}
