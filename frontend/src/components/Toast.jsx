import { AlertCircle, CheckCircle2, X } from 'lucide-react'

export default function Toast({ type = 'success', message, onClose }) {
  if (!message) return null

  const isError = type === 'error'

  return (
    <div
      role="status"
      className={`fixed bottom-5 right-5 z-50 flex max-w-sm items-start gap-3 rounded-2xl border p-4 shadow-lg ${
        isError
          ? 'border-[#FECACA] bg-[#FEF2F2] text-[#991B1B]'
          : 'border-[#BBF7D0] bg-[#F0FDF4] text-[#166534]'
      }`}
    >
      {isError ? (
        <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#DC2626]" />
      ) : (
        <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#16A34A]" />
      )}
      <p className="text-sm font-medium">{message}</p>
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          aria-label="Dismiss notification"
          className="ml-auto rounded-lg p-0.5 opacity-70 transition-opacity hover:opacity-100"
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  )
}
