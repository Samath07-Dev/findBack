export const CATEGORIES = [
  { name: 'Electronics', label: 'Electronics', short: 'Phones, laptops, earbuds' },
  { name: 'Wallets', label: 'Wallets', short: 'Wallets, purses, cardholders' },
  { name: 'Documents & ID Cards', label: 'Documents & ID Cards', short: 'IDs, passports, certificates' },
  { name: 'Bags', label: 'Bags', short: 'Backpacks, totes, luggage' },
  { name: 'Keys', label: 'Keys', short: 'House, car, locker keys' },
  { name: 'Accessories', label: 'Accessories', short: 'Watches, glasses, jewelry' },
  { name: 'Clothing', label: 'Clothing', short: 'Jackets, caps, scarves' },
  { name: 'Books', label: 'Books', short: 'Textbooks, notebooks, novels' },
  { name: 'Personal Items', label: 'Personal Items', short: 'Bottles, umbrellas, tools' },
  { name: 'Other', label: 'Other', short: 'Everything else' },
]

export const REPORT_TYPES = ['Lost', 'Found']

export const STATUSES = ['Open', 'Claimed', 'Returned']

export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp']
export const ALLOWED_IMAGE_EXTENSIONS = ['jpg', 'jpeg', 'png', 'webp']
export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024

export function formatDate(isoDate) {
  if (!isoDate) return '—'
  try {
    const dateObj = isoDate.includes('T') ? new Date(isoDate) : new Date(`${isoDate}T00:00:00`)
    if (Number.isNaN(dateObj.getTime())) return isoDate
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }).format(dateObj)
  } catch {
    return isoDate
  }
}

export function getStatusBadgeClasses(status) {
  switch (status) {
    case 'Returned':
      return 'bg-[#F0FDF4] text-[#16A34A] border-[#BBF7D0]'
    case 'Claimed':
      return 'bg-[#FFFBEB] text-[#D97706] border-[#FDE68A]'
    case 'Open':
    default:
      return 'bg-[#F5F3FF] text-[#5B21B6] border-[#DDD6FE]'
  }
}

export function getTypeBadgeClasses(reportType) {
  if (reportType === 'Lost') {
    return 'bg-[#FEF2F2] text-[#DC2626] border-[#FECACA]'
  }
  return 'bg-[#F0FDF4] text-[#16A34A] border-[#BBF7D0]'
}

export function buildWhatsAppLink(phone, itemName) {
  if (!phone) return null
  const digits = phone.replace(/[^\d]/g, '')
  if (digits.length < 7) return null
  const message = encodeURIComponent(
    `Hello! I saw your report for "${itemName}" on FindBack and would like to connect.`
  )
  return `https://wa.me/${digits}?text=${message}`
}

export function getTodayIsoDate() {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}
