import { Search, X } from 'lucide-react'

export default function SearchBar({
  value,
  onChange,
  onSubmit,
  onClear,
  placeholder = 'Search for lost or found items...',
  buttonLabel = 'Search',
  size = 'md',
}) {
  const handleFormSubmit = (e) => {
    e.preventDefault()
    if (onSubmit) onSubmit(value)
  }

  const heightClass = size === 'lg' ? 'py-3.5' : 'py-2.5'

  return (
    <form
      onSubmit={handleFormSubmit}
      className="flex w-full items-center gap-2 rounded-2xl border border-[#E4E4E7] bg-white p-1.5 shadow-sm transition-all focus-within:border-[#7C3AED] focus-within:ring-4 focus-within:ring-[#F5F3FF]"
    >
      <div className="flex flex-1 items-center gap-2.5 pl-3">
        <Search className="h-5 w-5 shrink-0 text-[#71717A]" />
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          aria-label={placeholder}
          className={`w-full bg-transparent text-sm text-[#18181B] placeholder:text-[#A1A1AA] focus:outline-none ${heightClass}`}
        />
        {value && onClear && (
          <button
            type="button"
            onClick={onClear}
            aria-label="Clear search"
            className="rounded-lg p-1.5 text-[#71717A] transition-colors hover:bg-[#F4F4F5] hover:text-[#18181B]"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>
      <button
        type="submit"
        className="shrink-0 rounded-xl bg-[#7C3AED] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#5B21B6]"
      >
        {buttonLabel}
      </button>
    </form>
  )
}
