import { Link } from 'react-router-dom'
import { ArrowLeft, SearchX } from 'lucide-react'

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-2xl flex-col items-center justify-center px-4 py-24 text-center sm:px-6 lg:px-8">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#F5F3FF] text-[#7C3AED]">
        <SearchX className="h-8 w-8" />
      </div>
      <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-[#18181B]">404</h1>
      <p className="mt-2 text-lg font-semibold text-[#18181B]">Page not found</p>
      <p className="mt-2 max-w-md text-sm text-[#71717A]">
        The page you&apos;re looking for doesn&apos;t exist or may have been moved.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link
          to="/"
          className="inline-flex items-center gap-2 rounded-xl bg-[#7C3AED] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#5B21B6]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Home
        </Link>
        <Link
          to="/browse"
          className="inline-flex items-center rounded-xl border border-[#E4E4E7] bg-white px-5 py-2.5 text-sm font-semibold text-[#18181B] transition-colors hover:bg-[#FAFAFA]"
        >
          Browse Items
        </Link>
      </div>
    </div>
  )
}
