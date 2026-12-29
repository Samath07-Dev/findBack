import { Link } from 'react-router-dom'

export default function CategoryCard({ name, label, short, icon: Icon }) {
  const target = `/browse?category=${encodeURIComponent(name)}`

  return (
    <Link
      to={target}
      className="group flex flex-col items-start gap-3 rounded-2xl border border-[#E4E4E7] bg-white p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#C4B5FD] hover:bg-[#F5F3FF]/50 hover:shadow-sm"
    >
      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#F5F3FF] text-[#7C3AED] transition-colors group-hover:bg-[#7C3AED] group-hover:text-white">
        {Icon && <Icon className="h-5 w-5" />}
      </div>
      <div>
        <h3 className="text-sm font-semibold text-[#18181B] group-hover:text-[#5B21B6]">
          {label}
        </h3>
        {short && <p className="mt-0.5 text-xs text-[#71717A]">{short}</p>}
      </div>
    </Link>
  )
}
