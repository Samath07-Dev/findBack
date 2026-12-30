import { useEffect, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  Calendar,
  Clock,
  Info,
  Mail,
  MapPin,
  MessageCircle,
  Package,
  Phone,
  Tag,
  User,
  X,
} from 'lucide-react'
import { fetchItemById, fetchRelatedItems, updateItemStatus } from '../services/api'
import {
  buildWhatsAppLink,
  formatDate,
  getStatusBadgeClasses,
  getTypeBadgeClasses,
  STATUSES,
} from '../utils/constants'
import LoadingSpinner from '../components/LoadingSpinner'
import ConfirmDialog from '../components/ConfirmDialog'
import ItemCard from '../components/ItemCard'
import Toast from '../components/Toast'

export default function ItemDetails() {
  const { id } = useParams()
  const location = useLocation()

  const [item, setItem] = useState(null)
  const [relatedItems, setRelatedItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)
  const [error, setError] = useState('')
  const [imageError, setImageError] = useState(false)
  const [lightboxOpen, setLightboxOpen] = useState(false)

  const [pendingStatus, setPendingStatus] = useState(null)
  const [updatingStatus, setUpdatingStatus] = useState(false)

  const [toast, setToast] = useState(location.state?.toast || null)

  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => setToast(null), 5000)
    return () => clearTimeout(timer)
  }, [toast])

  useEffect(() => {
    let active = true

    async function loadDetails() {
      setLoading(true)
      setError('')
      setNotFound(false)
      setImageError(false)

      try {
        const fetched = await fetchItemById(id)
        if (!active) return
        setItem(fetched)

        const related = await fetchRelatedItems(id, 3)
        if (active) setRelatedItems(related)
      } catch (err) {
        if (!active) return
        if (err.status === 404) {
          setNotFound(true)
        } else {
          setError(err.message || 'Failed to load item details.')
        }
      } finally {
        if (active) setLoading(false)
      }
    }

    loadDetails()
    return () => {
      active = false
    }
  }, [id])

  useEffect(() => {
    setImageError(false)
  }, [item?.image_url])

  const handleConfirmStatusChange = async () => {
    if (!pendingStatus || !item) return
    setUpdatingStatus(true)
    try {
      const response = await updateItemStatus(item.id, pendingStatus)
      setItem(response.item)
      setToast({
        type: 'success',
        message: `Status updated to "${pendingStatus}".`,
      })
    } catch (err) {
      setToast({
        type: 'error',
        message: err.message || 'Could not update item status.',
      })
    } finally {
      setUpdatingStatus(false)
      setPendingStatus(null)
    }
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <LoadingSpinner label="Loading item details..." size="lg" />
      </div>
    )
  }

  if (notFound) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center sm:px-6 lg:px-8">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#F5F3FF] text-[#7C3AED]">
          <Package className="h-8 w-8" />
        </div>
        <h1 className="mt-5 text-3xl font-bold text-[#18181B]">Item Not Found</h1>
        <p className="mt-2 text-sm text-[#71717A]">
          The report you are looking for does not exist or may have been removed.
        </p>
        <Link
          to="/browse"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#7C3AED] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#5B21B6]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Browse Items
        </Link>
      </div>
    )
  }

  if (error || !item) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center sm:px-6 lg:px-8">
        <p className="text-base font-medium text-[#DC2626]">{error || 'Unable to display item.'}</p>
        <Link
          to="/browse"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#7C3AED] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#5B21B6]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Browse Items
        </Link>
      </div>
    )
  }

  const hasImage = Boolean(item.image_url) && !imageError
  const whatsappUrl = buildWhatsAppLink(item.contact_phone, item.item_name)

  return (
    <div className="bg-white py-10 sm:py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Back link */}
        <Link
          to="/browse"
          className="inline-flex items-center gap-2 text-sm font-medium text-[#71717A] transition-colors hover:text-[#7C3AED]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Browse Items
        </Link>

        {/* Main 2-column layout */}
        <div className="mt-6 grid gap-8 lg:grid-cols-12">
          {/* Left: Photo */}
          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-2xl border border-[#E4E4E7] bg-[#F5F3FF]">
              {hasImage ? (
                <button
                  type="button"
                  onClick={() => setLightboxOpen(true)}
                  className="block w-full cursor-zoom-in focus:outline-none"
                  aria-label="Enlarge item photograph"
                >
                  <img
                    src={item.image_url}
                    alt={item.item_name}
                    onError={() => setImageError(true)}
                    className="aspect-[4/3] w-full object-cover transition-transform duration-300 hover:scale-[1.02]"
                  />
                </button>
              ) : (
                <div className="flex aspect-[4/3] w-full flex-col items-center justify-center gap-3 text-[#7C3AED]/70">
                  <Package className="h-14 w-14" />
                  <span className="text-sm font-medium text-[#71717A]">
                    No photograph was uploaded for this report.
                  </span>
                </div>
              )}
            </div>
            {hasImage && (
              <p className="mt-2 text-center text-xs text-[#71717A]">
                Click the photograph to view full size.
              </p>
            )}
          </div>

          {/* Right: Info */}
          <div className="space-y-6 lg:col-span-6">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${getTypeBadgeClasses(
                    item.report_type
                  )}`}
                >
                  {item.report_type}
                </span>
                <span
                  className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${getStatusBadgeClasses(
                    item.status
                  )}`}
                >
                  Status: {item.status}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full border border-[#E4E4E7] bg-[#FAFAFA] px-3 py-1 text-xs font-medium text-[#71717A]">
                  <Tag className="h-3.5 w-3.5 text-[#7C3AED]" />
                  {item.category}
                </span>
              </div>

              <h1 className="mt-4 text-3xl font-bold tracking-tight text-[#18181B]">
                {item.item_name}
              </h1>

              <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-[#52525B] sm:text-base">
                {item.description}
              </p>
            </div>

            {/* Metadata grid */}
            <div className="grid gap-4 rounded-2xl border border-[#E4E4E7] bg-[#FAFAFA] p-5 sm:grid-cols-2">
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#7C3AED]" />
                <div>
                  <p className="text-xs font-medium text-[#71717A]">Location</p>
                  <p className="mt-0.5 text-sm font-semibold text-[#18181B]">{item.location}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Calendar className="mt-0.5 h-5 w-5 shrink-0 text-[#7C3AED]" />
                <div>
                  <p className="text-xs font-medium text-[#71717A]">
                    Date {item.report_type === 'Lost' ? 'Lost' : 'Found'}
                  </p>
                  <p className="mt-0.5 text-sm font-semibold text-[#18181B]">
                    {formatDate(item.item_date)}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 sm:col-span-2">
                <Clock className="mt-0.5 h-5 w-5 shrink-0 text-[#7C3AED]" />
                <div>
                  <p className="text-xs font-medium text-[#71717A]">Date Reported</p>
                  <p className="mt-0.5 text-sm font-semibold text-[#18181B]">
                    {formatDate(item.created_at)}
                  </p>
                </div>
              </div>
            </div>

            {/* Contact Card */}
            <div className="rounded-2xl border border-[#E4E4E7] bg-white p-5 shadow-xs">
              <h2 className="text-base font-semibold text-[#18181B]">Contact Reporter</h2>
              <div className="mt-4 space-y-2.5 text-sm">
                <div className="flex items-center gap-2.5 text-[#18181B]">
                  <User className="h-4 w-4 text-[#7C3AED]" />
                  <span className="font-medium">{item.contact_name}</span>
                </div>
                <div className="flex items-center gap-2.5 text-[#71717A]">
                  <Mail className="h-4 w-4 text-[#7C3AED]" />
                  <a
                    href={`mailto:${item.contact_email}`}
                    className="break-all hover:text-[#7C3AED]"
                  >
                    {item.contact_email}
                  </a>
                </div>
                {item.contact_phone && (
                  <div className="flex items-center gap-2.5 text-[#71717A]">
                    <Phone className="h-4 w-4 text-[#7C3AED]" />
                    <a
                      href={`tel:${item.contact_phone}`}
                      className="hover:text-[#7C3AED]"
                    >
                      {item.contact_phone}
                    </a>
                  </div>
                )}
              </div>

              <div className="mt-5 flex flex-wrap gap-2.5">
                <a
                  href={`mailto:${item.contact_email}?subject=${encodeURIComponent(
                    `FindBack Inquiry: ${item.item_name}`
                  )}`}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#7C3AED] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#5B21B6]"
                >
                  <Mail className="h-4 w-4" />
                  Send Email
                </a>
                {item.contact_phone && (
                  <a
                    href={`tel:${item.contact_phone}`}
                    className="inline-flex items-center gap-2 rounded-xl border border-[#E4E4E7] bg-white px-4 py-2.5 text-sm font-semibold text-[#18181B] transition-colors hover:bg-[#F5F3FF] hover:text-[#5B21B6]"
                  >
                    <Phone className="h-4 w-4" />
                    Call
                  </a>
                )}
                {whatsappUrl && (
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl border border-[#BBF7D0] bg-[#F0FDF4] px-4 py-2.5 text-sm font-semibold text-[#16A34A] transition-colors hover:bg-[#DCFCE7]"
                  >
                    <MessageCircle className="h-4 w-4" />
                    WhatsApp
                  </a>
                )}
              </div>
            </div>

            {/* Status Management */}
            <div className="rounded-2xl border border-[#E4E4E7] bg-[#FAFAFA] p-5">
              <h2 className="text-base font-semibold text-[#18181B]">Update Item Status</h2>
              <div className="mt-2 flex items-start gap-2 rounded-xl bg-white p-3 text-xs leading-relaxed text-[#71717A] border border-[#E4E4E7]">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#7C3AED]" />
                <span>
                  Public demo notice: Anyone visiting this page can update the item&apos;s
                  status. Status changes are not verified ownership actions.
                </span>
              </div>
              <div className="mt-4 flex flex-wrap gap-2.5">
                {STATUSES.map((statusOption) => {
                  const isCurrent = item.status === statusOption
                  return (
                    <button
                      key={statusOption}
                      type="button"
                      disabled={isCurrent || updatingStatus}
                      onClick={() => setPendingStatus(statusOption)}
                      className={`rounded-xl px-4 py-2 text-sm font-semibold transition-colors ${
                        isCurrent
                          ? 'cursor-default border border-[#7C3AED] bg-[#7C3AED] text-white'
                          : 'border border-[#E4E4E7] bg-white text-[#18181B] hover:border-[#C4B5FD] hover:bg-[#F5F3FF] hover:text-[#5B21B6]'
                      }`}
                    >
                      {isCurrent ? `${statusOption} (Current)` : `Mark as ${statusOption}`}
                    </button>
                  )
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Related Items */}
        {relatedItems.length > 0 && (
          <section className="mt-16 border-t border-[#E4E4E7] pt-12">
            <div className="mb-6">
              <h2 className="text-2xl font-bold tracking-tight text-[#18181B]">
                Related Items in {item.category}
              </h2>
              <p className="mt-1 text-sm text-[#71717A]">
                Other reports from the same category that may be helpful.
              </p>
            </div>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {relatedItems.map((rel) => (
                <ItemCard key={rel.id} item={rel} />
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Lightbox */}
      {lightboxOpen && hasImage && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
          onClick={() => setLightboxOpen(false)}
          role="dialog"
          aria-modal="true"
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            aria-label="Close image preview"
            className="absolute right-4 top-4 rounded-full bg-white/15 p-2 text-white transition-colors hover:bg-white/25"
          >
            <X className="h-6 w-6" />
          </button>
          <img
            src={item.image_url}
            alt={item.item_name}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] max-w-[92vw] rounded-xl object-contain shadow-2xl"
          />
        </div>
      )}

      {/* Confirmation dialog */}
      <ConfirmDialog
        open={Boolean(pendingStatus)}
        title="Confirm Status Update"
        message={`Are you sure you want to change the status of "${item.item_name}" from "${item.status}" to "${pendingStatus}"? This change is publicly visible and saved immediately.`}
        confirmLabel="Update Status"
        loading={updatingStatus}
        onConfirm={handleConfirmStatusChange}
        onCancel={() => setPendingStatus(null)}
      />

      <Toast
        type={toast?.type}
        message={toast?.message}
        onClose={() => setToast(null)}
      />
    </div>
  )
}
