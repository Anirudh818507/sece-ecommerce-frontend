import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { fetchProductById, fetchProducts } from './config/api'
import { useAuth } from './context/AuthContext'
import { formatPrice } from './utils/format'
import ProductCard from './components/ProductCard'
import { CloseIcon, PackageIcon, PlusIcon, SearchIcon } from './components/Icons'

export default function Products() {
  const { token, isAuthenticated, isSellerOrAdmin, logout } = useAuth()
  const [refreshTick, setRefreshTick] = useState(0)
  const [catalog, setCatalog] = useState({ token: null, tick: -1, items: [], error: '' })
  const [searchQuery, setSearchQuery] = useState('')
  const [sortBy, setSortBy] = useState('default')
  const [selectedProduct, setSelectedProduct] = useState(null)
  const [detailLoading, setDetailLoading] = useState(false)
  const [detailError, setDetailError] = useState('')
  const [detailImgError, setDetailImgError] = useState(false)

  useEffect(() => {
    if (!selectedProduct) return
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setSelectedProduct(null)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [selectedProduct])

  useEffect(() => {
    if (!isAuthenticated || !token) return

    const controller = new AbortController()
    fetchProducts(100, controller.signal)
      .then((data) => {
        setCatalog({
          token,
          tick: refreshTick,
          items: Array.isArray(data) ? data : [],
          error: '',
        })
      })
      .catch((err) => {
        if (err.name === 'AbortError') return
        if (err.status === 401) {
          logout()
          setCatalog({
            token: null,
            tick: refreshTick,
            items: [],
            error: 'Your session expired. Please sign in again to browse products.',
          })
          return
        }
        setCatalog({
          token,
          tick: refreshTick,
          items: [],
          error: err.message || 'Failed to load products.',
        })
      })

    return () => controller.abort()
  }, [isAuthenticated, token, refreshTick, logout])

  const loading =
    isAuthenticated && (catalog.token !== token || catalog.tick !== refreshTick)
  const products = useMemo(
    () => (isAuthenticated ? catalog.items : []),
    [isAuthenticated, catalog.items]
  )
  const error = catalog.error

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    const list = query
      ? products.filter((item) => item.title?.toLowerCase().includes(query))
      : [...products]

    if (sortBy === 'price-asc') {
      list.sort((a, b) => Number(a.price) - Number(b.price))
    } else if (sortBy === 'price-desc') {
      list.sort((a, b) => Number(b.price) - Number(a.price))
    } else if (sortBy === 'title-asc') {
      list.sort((a, b) => String(a.title).localeCompare(String(b.title)))
    }

    return list
  }, [products, searchQuery, sortBy])

  const handleOpenDetails = async (item) => {
    setSelectedProduct(item)
    setDetailError('')
    setDetailImgError(false)
    setDetailLoading(true)
    try {
      const fresh = await fetchProductById(item._id)
      if (fresh) setSelectedProduct(fresh)
    } catch (err) {
      setDetailError(err.message || 'Could not refresh product details.')
    } finally {
      setDetailLoading(false)
    }
  }

  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">Product Catalog</h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Browse live products from verified sellers across the marketplace.
          </p>
        </div>

        {isSellerOrAdmin ? (
          <Link
            to="/manage"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-slate-700"
          >
            <PlusIcon className="h-4 w-4" />
            Manage Products
          </Link>
        ) : null}
      </div>

      {!isAuthenticated ? (
        <div className="mt-10 rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-xs sm:p-12">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-700">
            <PackageIcon className="h-6 w-6" />
          </div>
          <h2 className="mt-4 text-xl font-semibold text-slate-900">
            Sign in required to view products
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-slate-600">
            {error ||
              'Our product catalog API requires a valid JWT session. Sign in or create a free account to browse all listings.'}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              to="/login"
              className="rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-slate-700"
            >
              Sign in
            </Link>
            <Link
              to="/register"
              className="rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50"
            >
              Create account
            </Link>
          </div>
        </div>
      ) : (
        <>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative w-full sm:max-w-sm">
              <SearchIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search products by name..."
                aria-label="Search products by name"
                className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/10"
              />
            </div>

            <div className="flex items-center justify-between gap-3 sm:justify-end">
              <span className="text-xs font-medium text-slate-500">
                {loading
                  ? 'Loading...'
                  : `${filteredProducts.length} ${
                      filteredProducts.length === 1 ? 'product' : 'products'
                    }`}
              </span>

              <label htmlFor="sort-products" className="sr-only">
                Sort products
              </label>
              <select
                id="sort-products"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-700 focus:border-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/10"
              >
                <option value="default">Sort: Featured</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="title-asc">Name: A to Z</option>
              </select>
            </div>
          </div>

          {loading ? (
            <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {[0, 1, 2, 3, 4, 5, 6, 7].map((idx) => (
                <div
                  key={idx}
                  className="overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 shadow-xs"
                >
                  <div className="aspect-[4/3] animate-pulse rounded-xl bg-slate-200" />
                  <div className="mt-4 h-4 w-3/4 animate-pulse rounded bg-slate-200" />
                  <div className="mt-3 h-5 w-1/3 animate-pulse rounded bg-slate-200" />
                </div>
              ))}
            </div>
          ) : error ? (
            <div
              role="alert"
              className="mt-8 flex flex-col items-center justify-between gap-4 rounded-2xl border border-red-200 bg-red-50 p-6 text-center sm:flex-row sm:text-left"
            >
              <p className="text-sm font-medium text-red-700">{error}</p>
              <button
                type="button"
                onClick={() => setRefreshTick((t) => t + 1)}
                className="rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-red-700"
              >
                Try again
              </button>
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-xs">
              <p className="text-base font-semibold text-slate-900">
                {searchQuery ? 'No matching products found' : 'No products available yet'}
              </p>
              <p className="mt-1.5 text-sm text-slate-600">
                {searchQuery
                  ? 'Try adjusting your search keywords.'
                  : 'Check back soon or add products from the seller console.'}
              </p>
              {searchQuery ? (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="mt-4 rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Clear search
                </button>
              ) : null}
            </div>
          ) : (
            <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {filteredProducts.map((item) => (
                <ProductCard key={item._id} product={item} onSelect={handleOpenDetails} />
              ))}
            </div>
          )}
        </>
      )}

      {selectedProduct ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="detail-modal-title"
        >
          <div className="w-full max-w-lg overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
              <h2 id="detail-modal-title" className="text-base font-semibold text-slate-900">
                Product Details
              </h2>
              <button
                type="button"
                onClick={() => setSelectedProduct(null)}
                aria-label="Close product details"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <CloseIcon className="h-5 w-5" />
              </button>
            </div>

            <div className="p-6">
              <div className="flex aspect-[4/3] w-full items-center justify-center overflow-hidden rounded-xl bg-slate-100">
                {selectedProduct.image && !detailImgError ? (
                  <img
                    src={selectedProduct.image}
                    alt={selectedProduct.title}
                    onError={() => setDetailImgError(true)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex flex-col items-center gap-2 text-slate-400">
                    <PackageIcon className="h-8 w-8" />
                    <span className="text-xs font-medium">No image preview</span>
                  </div>
                )}
              </div>

              <h3 className="mt-5 text-xl font-bold text-slate-900">{selectedProduct.title}</h3>
              <p className="mt-2 text-2xl font-bold text-slate-900">
                {formatPrice(selectedProduct.price)}
              </p>

              {detailLoading ? (
                <p className="mt-2 text-xs text-slate-500">Refreshing latest product data...</p>
              ) : null}
              {detailError ? (
                <p className="mt-2 text-xs text-amber-700">{detailError}</p>
              ) : null}

              <dl className="mt-4 space-y-1.5 rounded-xl bg-slate-50 p-4 text-xs text-slate-600">
                <div className="flex justify-between gap-2">
                  <dt className="font-medium text-slate-500">Product ID</dt>
                  <dd className="font-mono text-slate-800">{selectedProduct._id}</dd>
                </div>
                {selectedProduct.createdAt ? (
                  <div className="flex justify-between gap-2">
                    <dt className="font-medium text-slate-500">Listed</dt>
                    <dd className="text-slate-800">
                      {new Date(selectedProduct.createdAt).toLocaleDateString()}
                    </dd>
                  </div>
                ) : null}
              </dl>

              <div className="mt-6 flex justify-end">
                <button
                  type="button"
                  onClick={() => setSelectedProduct(null)}
                  className="rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-700"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  )
}
