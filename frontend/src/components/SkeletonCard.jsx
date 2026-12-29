export default function SkeletonCard() {
  return (
    <div className="overflow-hidden rounded-2xl border border-[#E4E4E7] bg-white">
      <div className="aspect-[4/3] w-full animate-pulse bg-[#F4F4F5]" />
      <div className="space-y-3 p-5">
        <div className="h-3.5 w-24 animate-pulse rounded bg-[#F5F3FF]" />
        <div className="h-5 w-3/4 animate-pulse rounded bg-[#F4F4F5]" />
        <div className="space-y-2 pt-1">
          <div className="h-3.5 w-2/3 animate-pulse rounded bg-[#F4F4F5]" />
          <div className="h-3.5 w-1/3 animate-pulse rounded bg-[#F4F4F5]" />
        </div>
        <div className="border-t border-[#F4F4F5] pt-3">
          <div className="h-4 w-24 animate-pulse rounded bg-[#F4F4F5]" />
        </div>
      </div>
    </div>
  )
}
