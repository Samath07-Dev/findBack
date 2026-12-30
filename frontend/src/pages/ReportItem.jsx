import { useEffect, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import {
  AlertCircle,
  CheckCircle2,
  ImagePlus,
  Loader2,
  PackageSearch,
  RefreshCw,
  Search,
  Trash2,
} from 'lucide-react'
import { createItem } from '../services/api'
import {
  ALLOWED_IMAGE_EXTENSIONS,
  ALLOWED_IMAGE_TYPES,
  CATEGORIES,
  getTodayIsoDate,
  MAX_IMAGE_SIZE_BYTES,
} from '../utils/constants'

const EMAIL_RE = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/

export default function ReportItem() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const fileInputRef = useRef(null)

  const initialType = (() => {
    const param = (searchParams.get('type') || '').toLowerCase()
    if (param === 'found') return 'Found'
    if (param === 'lost') return 'Lost'
    return ''
  })()

  const [form, setForm] = useState({
    item_name: '',
    report_type: initialType,
    category: '',
    description: '',
    location: '',
    item_date: getTodayIsoDate(),
    contact_name: '',
    contact_email: '',
    contact_phone: '',
  })

  const [imageFile, setImageFile] = useState(null)
  const [imagePreview, setImagePreview] = useState('')
  const [previewError, setPreviewError] = useState(false)
  const [errors, setErrors] = useState({})
  const [submitError, setSubmitError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)

  useEffect(() => {
    const param = (searchParams.get('type') || '').toLowerCase()
    if (param === 'lost') {
      setForm((prev) => ({ ...prev, report_type: 'Lost' }))
    } else if (param === 'found') {
      setForm((prev) => ({ ...prev, report_type: 'Found' }))
    }
  }, [searchParams])

  const previewRef = useRef('')

  useEffect(() => {
    previewRef.current = imagePreview
  }, [imagePreview])

  useEffect(() => {
    return () => {
      if (previewRef.current && previewRef.current.startsWith('blob:')) {
        URL.revokeObjectURL(previewRef.current)
      }
    }
  }, [])

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }))
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev }
        delete next[field]
        return next
      })
    }
  }

  const handleImageSelect = (event) => {
    const file = event.target.files?.[0]
    if (!file) return

    const ext = file.name.split('.').pop()?.toLowerCase() || ''
    const hasValidExt = ALLOWED_IMAGE_EXTENSIONS.includes(ext)
    const hasValidMime =
      !file.type || ALLOWED_IMAGE_TYPES.includes(file.type) || file.type === 'image/jpg'
    if (!hasValidExt || !hasValidMime) {
      setErrors((prev) => ({
        ...prev,
        image: 'Unsupported file format. Please choose a JPG, JPEG, PNG, or WEBP image.',
      }))
      event.target.value = ''
      return
    }

    if (file.size > MAX_IMAGE_SIZE_BYTES) {
      setErrors((prev) => ({
        ...prev,
        image: 'Image size must be 5 MB or less.',
      }))
      event.target.value = ''
      return
    }

    setImageFile(file)
    setPreviewError(false)
    const reader = new FileReader()
    reader.onload = () => {
      setImagePreview(typeof reader.result === 'string' ? reader.result : '')
    }
    reader.readAsDataURL(file)
    setErrors((prev) => {
      const next = { ...prev }
      delete next.image
      return next
    })
  }

  const handleRemoveImage = () => {
    setImageFile(null)
    setImagePreview('')
    setPreviewError(false)
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  const validate = () => {
    const next = {}
    if (!form.report_type) {
      next.report_type = 'Please select whether you lost or found this item.'
    }
    if (!form.item_name.trim()) {
      next.item_name = 'Item name is required.'
    }
    if (!form.category) {
      next.category = 'Please select a category.'
    }
    if (!form.description.trim()) {
      next.description = 'Description is required.'
    } else if (form.description.trim().length < 5) {
      next.description = 'Please enter at least 5 characters describing the item.'
    }
    if (!form.location.trim()) {
      next.location = 'Location is required.'
    }
    if (!form.item_date) {
      next.item_date = 'Please select a valid date.'
    } else if (form.item_date > getTodayIsoDate()) {
      next.item_date = 'Date cannot be in the future.'
    }
    if (!form.contact_name.trim()) {
      next.contact_name = 'Contact name is required.'
    }
    if (!form.contact_email.trim() || !EMAIL_RE.test(form.contact_email.trim())) {
      next.contact_email = 'Please enter a valid email address.'
    }
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitError('')

    if (!validate()) return

    const formData = new FormData()
    formData.append('item_name', form.item_name.trim())
    formData.append('report_type', form.report_type)
    formData.append('category', form.category)
    formData.append('description', form.description.trim())
    formData.append('location', form.location.trim())
    formData.append('item_date', form.item_date)
    formData.append('contact_name', form.contact_name.trim())
    formData.append('contact_email', form.contact_email.trim())
    if (form.contact_phone.trim()) {
      formData.append('contact_phone', form.contact_phone.trim())
    }
    if (imageFile instanceof File) {
      formData.append('image', imageFile)
    }

    setSubmitting(true)
    setUploadProgress(0)
    try {
      const response = await createItem(formData, (progressEvent) => {
        if (progressEvent.total) {
          setUploadProgress(Math.round((progressEvent.loaded * 100) / progressEvent.total))
        }
      })
      navigate(`/items/${response.id}`, {
        state: {
          toast: {
            type: 'success',
            message: 'Your report has been published successfully.',
          },
        },
      })
    } catch (err) {
      setSubmitError(err.message || 'Failed to submit report.')
      if (err.fieldErrors && Object.keys(err.fieldErrors).length > 0) {
        setErrors((prev) => ({ ...prev, ...err.fieldErrors }))
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="bg-[#FAFAFA] py-10 sm:py-12">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold tracking-tight text-[#18181B] sm:text-4xl">
            Report a Lost or Found Item
          </h1>
          <p className="mt-2 text-base text-[#71717A]">
            Provide the details below to help someone reconnect with their belongings.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          noValidate
          className="space-y-8 rounded-2xl border border-[#E4E4E7] bg-white p-6 shadow-xs sm:p-8"
        >
          {submitError && (
            <div className="flex items-start gap-3 rounded-xl border border-[#FECACA] bg-[#FEF2F2] p-4 text-sm text-[#991B1B]">
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#DC2626]" />
              <span>{submitError}</span>
            </div>
          )}

          {/* Report Type Cards */}
          <div>
            <label className="mb-3 block text-sm font-semibold text-[#18181B]">
              What would you like to report? <span className="text-[#DC2626]">*</span>
            </label>
            <div className="grid gap-4 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => handleChange('report_type', 'Lost')}
                className={`flex items-start gap-3.5 rounded-2xl border-2 p-4 text-left transition-all ${
                  form.report_type === 'Lost'
                    ? 'border-[#7C3AED] bg-[#F5F3FF] shadow-xs'
                    : 'border-[#E4E4E7] bg-white hover:border-[#C4B5FD]'
                }`}
              >
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                    form.report_type === 'Lost'
                      ? 'bg-[#7C3AED] text-white'
                      : 'bg-[#FEF2F2] text-[#DC2626]'
                  }`}
                >
                  <Search className="h-5 w-5" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-[#18181B]">I Lost Something</span>
                    {form.report_type === 'Lost' && (
                      <CheckCircle2 className="h-4 w-4 text-[#7C3AED]" />
                    )}
                  </div>
                  <p className="mt-0.5 text-xs text-[#71717A]">
                    Report a missing belonging so finders can reach you.
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => handleChange('report_type', 'Found')}
                className={`flex items-start gap-3.5 rounded-2xl border-2 p-4 text-left transition-all ${
                  form.report_type === 'Found'
                    ? 'border-[#7C3AED] bg-[#F5F3FF] shadow-xs'
                    : 'border-[#E4E4E7] bg-white hover:border-[#C4B5FD]'
                }`}
              >
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                    form.report_type === 'Found'
                      ? 'bg-[#7C3AED] text-white'
                      : 'bg-[#F0FDF4] text-[#16A34A]'
                  }`}
                >
                  <PackageSearch className="h-5 w-5" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-[#18181B]">I Found Something</span>
                    {form.report_type === 'Found' && (
                      <CheckCircle2 className="h-4 w-4 text-[#7C3AED]" />
                    )}
                  </div>
                  <p className="mt-0.5 text-xs text-[#71717A]">
                    List an item you discovered to help locate its owner.
                  </p>
                </div>
              </button>
            </div>
            {errors.report_type && (
              <p className="mt-2 text-xs font-medium text-[#DC2626]">{errors.report_type}</p>
            )}
          </div>

          {/* Item Details */}
          <div className="space-y-5 border-t border-[#E4E4E7] pt-6">
            <h2 className="text-base font-semibold text-[#18181B]">Item Details</h2>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="item_name"
                  className="mb-1.5 block text-sm font-medium text-[#18181B]"
                >
                  Item Name <span className="text-[#DC2626]">*</span>
                </label>
                <input
                  id="item_name"
                  type="text"
                  value={form.item_name}
                  onChange={(e) => handleChange('item_name', e.target.value)}
                  placeholder="e.g., Black Leather Wallet"
                  className={`w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-[#18181B] placeholder:text-[#A1A1AA] focus:outline-none focus:ring-2 focus:ring-[#F5F3FF] ${
                    errors.item_name ? 'border-[#DC2626]' : 'border-[#E4E4E7] focus:border-[#7C3AED]'
                  }`}
                />
                {errors.item_name && (
                  <p className="mt-1 text-xs font-medium text-[#DC2626]">{errors.item_name}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="category"
                  className="mb-1.5 block text-sm font-medium text-[#18181B]"
                >
                  Category <span className="text-[#DC2626]">*</span>
                </label>
                <select
                  id="category"
                  value={form.category}
                  onChange={(e) => handleChange('category', e.target.value)}
                  className={`w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-[#18181B] focus:outline-none focus:ring-2 focus:ring-[#F5F3FF] ${
                    errors.category ? 'border-[#DC2626]' : 'border-[#E4E4E7] focus:border-[#7C3AED]'
                  }`}
                >
                  <option value="">Select a category</option>
                  {CATEGORIES.map((cat) => (
                    <option key={cat.name} value={cat.name}>
                      {cat.label}
                    </option>
                  ))}
                </select>
                {errors.category && (
                  <p className="mt-1 text-xs font-medium text-[#DC2626]">{errors.category}</p>
                )}
              </div>
            </div>

            <div>
              <label
                htmlFor="description"
                className="mb-1.5 block text-sm font-medium text-[#18181B]"
              >
                Description <span className="text-[#DC2626]">*</span>
              </label>
              <textarea
                id="description"
                rows={4}
                value={form.description}
                onChange={(e) => handleChange('description', e.target.value)}
                placeholder="Describe identifying details such as color, brand, size, or distinguishing marks..."
                className={`w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-[#18181B] placeholder:text-[#A1A1AA] focus:outline-none focus:ring-2 focus:ring-[#F5F3FF] ${
                  errors.description
                    ? 'border-[#DC2626]'
                    : 'border-[#E4E4E7] focus:border-[#7C3AED]'
                }`}
              />
              {errors.description && (
                <p className="mt-1 text-xs font-medium text-[#DC2626]">{errors.description}</p>
              )}
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="location"
                  className="mb-1.5 block text-sm font-medium text-[#18181B]"
                >
                  Location <span className="text-[#DC2626]">*</span>
                </label>
                <input
                  id="location"
                  type="text"
                  value={form.location}
                  onChange={(e) => handleChange('location', e.target.value)}
                  placeholder="e.g., Central Bus Station, Platform 4"
                  className={`w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-[#18181B] placeholder:text-[#A1A1AA] focus:outline-none focus:ring-2 focus:ring-[#F5F3FF] ${
                    errors.location ? 'border-[#DC2626]' : 'border-[#E4E4E7] focus:border-[#7C3AED]'
                  }`}
                />
                {errors.location && (
                  <p className="mt-1 text-xs font-medium text-[#DC2626]">{errors.location}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="item_date"
                  className="mb-1.5 block text-sm font-medium text-[#18181B]"
                >
                  Date {form.report_type === 'Found' ? 'Found' : form.report_type === 'Lost' ? 'Lost' : 'Lost / Found'}{' '}
                  <span className="text-[#DC2626]">*</span>
                </label>
                <input
                  id="item_date"
                  type="date"
                  max={getTodayIsoDate()}
                  value={form.item_date}
                  onChange={(e) => handleChange('item_date', e.target.value)}
                  className={`w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-[#18181B] focus:outline-none focus:ring-2 focus:ring-[#F5F3FF] ${
                    errors.item_date
                      ? 'border-[#DC2626]'
                      : 'border-[#E4E4E7] focus:border-[#7C3AED]'
                  }`}
                />
                {errors.item_date && (
                  <p className="mt-1 text-xs font-medium text-[#DC2626]">{errors.item_date}</p>
                )}
              </div>
            </div>
          </div>

          {/* Photo Upload */}
          <div className="space-y-3 border-t border-[#E4E4E7] pt-6">
            <div>
              <h2 className="text-base font-semibold text-[#18181B]">
                Photograph <span className="text-xs font-normal text-[#71717A]">(Optional)</span>
              </h2>
              <p className="mt-0.5 text-xs text-[#71717A]">
                Supported formats: JPG, JPEG, PNG, WEBP. Maximum size: 5 MB.
              </p>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
              onChange={handleImageSelect}
              className="hidden"
            />

            {imagePreview ? (
              <div className="overflow-hidden rounded-2xl border border-[#E4E4E7] bg-[#FAFAFA] p-3">
                <div className="aspect-[16/10] w-full overflow-hidden rounded-xl bg-white">
                  {previewError ? (
                    <div className="flex h-full w-full flex-col items-center justify-center gap-2 px-6 text-center">
                      <AlertCircle className="h-8 w-8 text-[#DC2626]" />
                      <p className="text-sm font-semibold text-[#18181B]">
                        Could not decode this image file.
                      </p>
                      <p className="max-w-sm text-xs text-[#71717A]">
                        If you renamed a <strong>.heic</strong> iPhone photo to{' '}
                        <strong>.jpg</strong>, the file is still HEIC inside. Please convert it
                        properly using <strong>Finder → Quick Actions → Convert Image → JPEG</strong>.
                      </p>
                    </div>
                  ) : (
                    <img
                      src={imagePreview}
                      alt="Selected item preview"
                      onError={() => setPreviewError(true)}
                      className="h-full w-full object-contain"
                    />
                  )}
                </div>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 px-1">
                  <span className="truncate text-xs font-medium text-[#71717A]">
                    {imageFile?.name} ({((imageFile?.size || 0) / 1024 / 1024).toFixed(2)} MB)
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#E4E4E7] bg-white px-3 py-1.5 text-xs font-semibold text-[#18181B] transition-colors hover:bg-[#F5F3FF] hover:text-[#5B21B6]"
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                      Replace
                    </button>
                    <button
                      type="button"
                      onClick={handleRemoveImage}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3 py-1.5 text-xs font-semibold text-[#DC2626] transition-colors hover:bg-[#FEE2E2]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex w-full flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#E4E4E7] bg-[#FAFAFA] px-6 py-10 text-center transition-colors hover:border-[#7C3AED] hover:bg-[#F5F3FF]/40"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#F5F3FF] text-[#7C3AED]">
                  <ImagePlus className="h-6 w-6" />
                </div>
                <p className="mt-3 text-sm font-semibold text-[#18181B]">
                  Click to upload a photograph
                </p>
                <p className="mt-1 text-xs text-[#71717A]">JPG, JPEG, PNG or WEBP up to 5 MB</p>
              </button>
            )}

            {errors.image && (
              <p className="text-xs font-medium text-[#DC2626]">{errors.image}</p>
            )}
          </div>

          {/* Contact Information */}
          <div className="space-y-5 border-t border-[#E4E4E7] pt-6">
            <div>
              <h2 className="text-base font-semibold text-[#18181B]">Contact Information</h2>
              <p className="mt-0.5 text-xs text-[#71717A]">
                Shown publicly on the item page so owners or finders can contact you.
              </p>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="contact_name"
                  className="mb-1.5 block text-sm font-medium text-[#18181B]"
                >
                  Your Name <span className="text-[#DC2626]">*</span>
                </label>
                <input
                  id="contact_name"
                  type="text"
                  value={form.contact_name}
                  onChange={(e) => handleChange('contact_name', e.target.value)}
                  placeholder="Full name"
                  className={`w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-[#18181B] placeholder:text-[#A1A1AA] focus:outline-none focus:ring-2 focus:ring-[#F5F3FF] ${
                    errors.contact_name
                      ? 'border-[#DC2626]'
                      : 'border-[#E4E4E7] focus:border-[#7C3AED]'
                  }`}
                />
                {errors.contact_name && (
                  <p className="mt-1 text-xs font-medium text-[#DC2626]">{errors.contact_name}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="contact_email"
                  className="mb-1.5 block text-sm font-medium text-[#18181B]"
                >
                  Email Address <span className="text-[#DC2626]">*</span>
                </label>
                <input
                  id="contact_email"
                  type="email"
                  value={form.contact_email}
                  onChange={(e) => handleChange('contact_email', e.target.value)}
                  placeholder="you@example.com"
                  className={`w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-[#18181B] placeholder:text-[#A1A1AA] focus:outline-none focus:ring-2 focus:ring-[#F5F3FF] ${
                    errors.contact_email
                      ? 'border-[#DC2626]'
                      : 'border-[#E4E4E7] focus:border-[#7C3AED]'
                  }`}
                />
                {errors.contact_email && (
                  <p className="mt-1 text-xs font-medium text-[#DC2626]">{errors.contact_email}</p>
                )}
              </div>
            </div>

            <div>
              <label
                htmlFor="contact_phone"
                className="mb-1.5 block text-sm font-medium text-[#18181B]"
              >
                Phone Number <span className="text-xs font-normal text-[#71717A]">(Optional)</span>
              </label>
              <input
                id="contact_phone"
                type="tel"
                value={form.contact_phone}
                onChange={(e) => handleChange('contact_phone', e.target.value)}
                placeholder="e.g., +1 555 010 1234"
                className={`w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-[#18181B] placeholder:text-[#A1A1AA] focus:outline-none focus:ring-2 focus:ring-[#F5F3FF] sm:max-w-sm ${
                  errors.contact_phone
                    ? 'border-[#DC2626]'
                    : 'border-[#E4E4E7] focus:border-[#7C3AED]'
                }`}
              />
              {errors.contact_phone && (
                <p className="mt-1 text-xs font-medium text-[#DC2626]">{errors.contact_phone}</p>
              )}
            </div>
          </div>

          {/* Submit */}
          <div className="flex flex-col-reverse items-stretch justify-end gap-3 border-t border-[#E4E4E7] pt-6 sm:flex-row sm:items-center">
            <button
              type="button"
              onClick={() => navigate(-1)}
              disabled={submitting}
              className="rounded-xl border border-[#E4E4E7] bg-white px-5 py-3 text-sm font-semibold text-[#18181B] transition-colors hover:bg-[#FAFAFA] disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#7C3AED] px-7 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#5B21B6] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  {imageFile && uploadProgress > 0 && uploadProgress < 100
                    ? `Uploading Photo (${uploadProgress}%)...`
                    : 'Submitting Report...'}
                </>
              ) : (
                'Submit Report'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
