import { SearchX } from 'lucide-react'

export default function EmptyState({
  title = 'No items found.',
  description = 'Try changing your search or filters.',
  actionLabel,
  onAction,
  icon: Icon = SearchX,
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#E4E4E7] bg-[#FAFAFA] px-6 py-16 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F5F3FF] text-[#7C3AED]">
        <Icon className="h-7 w-7" />
      </div>
      <h3 className="mt-4 text-lg font-semibold text-[#18181B]">{title}</h3>
      <p className="mt-1.5 max-w-sm text-sm text-[#71717A]">{description}</p>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="mt-5 inline-flex items-center rounded-xl bg-[#7C3AED] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#5B21B6]"
        >
          {actionLabel}
        </button>
      )}
    </div>
  )
}
