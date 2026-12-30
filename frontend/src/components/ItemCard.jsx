import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Calendar, MapPin, Package, Tag } from 'lucide-react'
import {
  formatDate,
  getStatusBadgeClasses,
  getTypeBadgeClasses,
} from '../utils/constants'

export default function ItemCard({ item }) {
  const [imageError, setImageError] = useState(false)

  useEffect(() => {
    setImageError(false)
  }, [item.image_url])

  const hasImage = Boolean(item.image_url) && !imageError

  return (
    <Link
      to={`/items/${item.id}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-[#E4E4E7] bg-white shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-[#C4B5FD] hover:shadow-md"
    >
      {/* Image */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#F5F3FF]">
        {hasImage ? (
          <img
            src={item.image_url}
            alt={item.item_name}
            loading="lazy"
            onError={() => setImageError(true)}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-[#7C3AED]/70">
            <Package className="h-10 w-10" />
            <span className="text-xs font-medium text-[#71717A]">No photo provided</span>
          </div>
        )}

        {/* Type badge overlay */}
        <span
          className={`absolute left-3 top-3 inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold shadow-xs ${getTypeBadgeClasses(
            item.report_type
          )}`}
        >
          {item.report_type}
        </span>

        {/* Status badge overlay */}
        <span
          className={`absolute right-3 top-3 inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold shadow-xs ${getStatusBadgeClasses(
            item.status
          )}`}
        >
          {item.status}
        </span>
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col p-5">
        <div className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-[#7C3AED]">
          <Tag className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate">{item.category}</span>
        </div>

        <h3 className="line-clamp-1 text-base font-semibold text-[#18181B] transition-colors group-hover:text-[#5B21B6]">
          {item.item_name}
        </h3>

        <div className="mt-3 space-y-1.5 text-xs text-[#71717A]">
          <div className="flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-[#A1A1AA]" />
            <span className="truncate">{item.location}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5 shrink-0 text-[#A1A1AA]" />
            <span>{formatDate(item.item_date)}</span>
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-[#F4F4F5] pt-3.5 text-sm font-semibold text-[#7C3AED]">
          <span className="inline-flex items-center gap-1.5 transition-colors group-hover:text-[#5B21B6]">
            View Details
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </span>
        </div>
      </div>
    </Link>
  )
}
