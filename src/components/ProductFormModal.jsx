import { useEffect, useState } from 'react'
import { productSchema } from '../validators/schemas'
import { CloseIcon, PackageIcon } from './Icons'

export default function ProductFormModal({
  open,
  mode = 'create',
  initialProduct = null,
  submitting = false,
  serverError = '',
  onSubmit,
  onClose,
}) {
  const [title, setTitle] = useState(() => initialProduct?.title ?? '')
  const [price, setPrice] = useState(() =>
    initialProduct?.price !== undefined && initialProduct?.price !== null
      ? String(initialProduct.price)
      : ''
  )
  const [image, setImage] = useState(() => initialProduct?.image ?? '')
  const [fieldErrors, setFieldErrors] = useState({})
  const [previewFailed, setPreviewFailed] = useState(false)

  useEffect(() => {
    if (!open) return
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && !submitting) onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open, submitting, onClose])

  if (!open) return null

  const handleSubmit = async (e) => {
    e.preventDefault()
    const parsed = productSchema.safeParse({ title, price, image })
    if (!parsed.success) {
      const nextErrors = {}
      for (const issue of parsed.error.issues) {
        const key = issue.path[0]
        if (key && !nextErrors[key]) nextErrors[key] = issue.message
      }
      setFieldErrors(nextErrors)
      return
    }
    setFieldErrors({})
    await onSubmit(parsed.data)
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-modal-title"
    >
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div>
            <h2 id="product-modal-title" className="text-lg font-semibold text-slate-900">
              {mode === 'edit' ? 'Edit Product' : 'Add New Product'}
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              {mode === 'edit'
                ? 'Update product details stored in the catalog.'
                : 'Publish a new product directly to the store catalog.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50"
          >
            <CloseIcon className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
          {serverError ? (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
            >
              {serverError}
            </div>
          ) : null}

          <div>
            <label htmlFor="product-title" className="block text-sm font-medium text-slate-700">
              Product Title
            </label>
            <input
              id="product-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Minimalist Mechanical Keyboard"
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/10"
            />
            {fieldErrors.title ? (
              <p className="mt-1 text-xs font-medium text-red-600">{fieldErrors.title}</p>
            ) : null}
          </div>

          <div>
            <label htmlFor="product-price" className="block text-sm font-medium text-slate-700">
              Price (USD)
            </label>
            <input
              id="product-price"
              type="number"
              step="0.01"
              min="0"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="49.99"
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/10"
            />
            {fieldErrors.price ? (
              <p className="mt-1 text-xs font-medium text-red-600">{fieldErrors.price}</p>
            ) : null}
          </div>

          <div>
            <label htmlFor="product-image" className="block text-sm font-medium text-slate-700">
              Image URL
            </label>
            <input
              id="product-image"
              type="url"
              value={image}
              onChange={(e) => {
                setImage(e.target.value)
                setPreviewFailed(false)
              }}
              placeholder="https://images.unsplash.com/..."
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/10"
            />
            {fieldErrors.image ? (
              <p className="mt-1 text-xs font-medium text-red-600">{fieldErrors.image}</p>
            ) : null}
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
            <p className="mb-2 text-xs font-medium text-slate-500">Image preview</p>
            <div className="flex h-36 items-center justify-center overflow-hidden rounded-lg bg-white">
              {image.trim() && !previewFailed ? (
                <img
                  src={image.trim()}
                  alt="Product preview"
                  onError={() => setPreviewFailed(true)}
                  className="h-full w-full object-contain"
                />
              ) : (
                <div className="flex flex-col items-center gap-1.5 text-slate-400">
                  <PackageIcon className="h-7 w-7" />
                  <span className="text-xs">Enter a valid image URL to preview</span>
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting
                ? mode === 'edit'
                  ? 'Saving...'
                  : 'Creating...'
                : mode === 'edit'
                  ? 'Save Changes'
                  : 'Create Product'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
