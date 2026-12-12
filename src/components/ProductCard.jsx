import { useState } from 'react'
import { formatPrice } from '../utils/format'
import { PackageIcon } from './Icons'

export default function ProductCard({
  product,
  image,
  title,
  price,
  onSelect,
  actions,
}) {
  const [imgError, setImgError] = useState(false)

  const resolvedTitle = product?.title ?? title ?? 'Untitled product'
  const resolvedPrice = product?.price ?? price ?? 0
  const resolvedImage = product?.image ?? image ?? ''

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md">
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100">
        {resolvedImage && !imgError ? (
          <img
            src={resolvedImage}
            alt={resolvedTitle}
            loading="lazy"
            onError={() => setImgError(true)}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-slate-400">
            <PackageIcon className="h-8 w-8" />
            <span className="text-xs font-medium">No image preview</span>
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
        <div>
          <h3 className="line-clamp-2 text-base font-semibold leading-snug text-slate-900">
            {resolvedTitle}
          </h3>
        </div>

        <div className="mt-4 flex items-center justify-between gap-3 border-t border-slate-100 pt-3">
          <span className="text-lg font-bold tracking-tight text-slate-900">
            {formatPrice(resolvedPrice)}
          </span>

          {actions ? (
            <div className="flex items-center gap-2">{actions}</div>
          ) : onSelect ? (
            <button
              type="button"
              onClick={() => onSelect(product)}
              className="rounded-lg bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-slate-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
            >
              View details
            </button>
          ) : null}
        </div>
      </div>
    </article>
  )
}
