export default function StatsCard({ label, value, icon: Icon, loading = false, tone = 'purple' }) {
  const toneStyles = {
    purple: 'bg-[#F5F3FF] text-[#7C3AED]',
    red: 'bg-[#FEF2F2] text-[#DC2626]',
    green: 'bg-[#F0FDF4] text-[#16A34A]',
    amber: 'bg-[#FFFBEB] text-[#D97706]',
  }

  return (
    <div className="flex items-center gap-4 rounded-2xl border border-[#E4E4E7] bg-white p-5 shadow-xs transition-colors hover:border-[#DDD6FE]">
      <div
        className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${
          toneStyles[tone] || toneStyles.purple
        }`}
      >
        {Icon && <Icon className="h-6 w-6" />}
      </div>
      <div>
        {loading ? (
          <div className="h-7 w-14 animate-pulse rounded-md bg-[#F4F4F5]" />
        ) : (
          <p className="text-2xl font-bold tracking-tight text-[#18181B]">{value}</p>
        )}
        <p className="mt-0.5 text-sm font-medium text-[#71717A]">{label}</p>
      </div>
    </div>
  )
}
