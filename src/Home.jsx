import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { fetchProducts } from './config/api'
import { useAuth } from './context/AuthContext'
import ProductCard from './components/ProductCard'
import { ArrowRightIcon, BagIcon, PackageIcon, ShieldIcon } from './components/Icons'

export default function Home() {
  const { token, isAuthenticated, isSellerOrAdmin, logout } = useAuth()
  const [catalog, setCatalog] = useState({ token: null, items: [], error: '' })

  useEffect(() => {
    if (!isAuthenticated || !token) return

    const controller = new AbortController()
    fetchProducts(4, controller.signal)
      .then((data) => {
        setCatalog({
          token,
          items: Array.isArray(data) ? data.slice(0, 4) : [],
          error: '',
        })
      })
      .catch((err) => {
        if (err.name === 'AbortError') return
        if (err.status === 401) {
          logout()
          return
        }
        setCatalog({
          token,
          items: [],
          error: err.message || 'Unable to load featured products.',
        })
      })

    return () => controller.abort()
  }, [isAuthenticated, token, logout])

  const loading = isAuthenticated && catalog.token !== token
  const featured = isAuthenticated ? catalog.items : []
  const error = isAuthenticated ? catalog.error : ''

  return (
    <div>
      {/* Hero section */}
      <section className="border-b border-slate-200/80 bg-white">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-12 lg:px-8 lg:py-24">
          <div className="lg:col-span-7">
            <span className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3.5 py-1 text-xs font-semibold tracking-wide text-slate-700">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              Verified Marketplace Catalog
            </span>

            <h1 className="mt-5 text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
              Curated goods, designed for everyday clarity.
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
              Explore live seller listings, discover quality essentials with transparent pricing,
              and manage your storefront from one fast, secure workspace.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Link
                to="/products"
                className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-slate-700"
              >
                Explore Products
                <ArrowRightIcon className="h-4 w-4" />
              </Link>

              {isAuthenticated ? (
                isSellerOrAdmin ? (
                  <Link
                    to="/manage"
                    className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50"
                  >
                    Open Seller Console
                  </Link>
                ) : null
              ) : (
                <Link
                  to="/register"
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50"
                >
                  Create Free Account
                </Link>
              )}
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-3xl border border-slate-200 bg-slate-50 p-6 sm:p-8">
              <div className="grid grid-cols-1 gap-4">
                <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-white">
                      <PackageIcon className="h-5 w-5" />
                    </span>
                    <div>
                      <h2 className="text-sm font-semibold text-slate-900">Live Product Inventory</h2>
                      <p className="text-xs text-slate-500">Real-time listings synced with MongoDB Atlas</p>
                    </div>
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-900">
                      <ShieldIcon className="h-5 w-5" />
                    </span>
                    <div>
                      <h2 className="text-sm font-semibold text-slate-900">Role-Based Access Control</h2>
                      <p className="text-xs text-slate-500">Buyer browsing &amp; Seller/Admin catalog CRUD</p>
                    </div>
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-900">
                      <BagIcon className="h-5 w-5" />
                    </span>
                    <div>
                      <h2 className="text-sm font-semibold text-slate-900">Streamlined Storefront</h2>
                      <p className="text-xs text-slate-500">Fast search, clear pricing, and responsive layout</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured products section */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Featured Products
            </h2>
            <p className="mt-1.5 text-sm text-slate-600">
              Latest arrivals fetched directly from your store backend.
            </p>
          </div>
          <Link
            to="/products"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-900 transition-colors hover:text-slate-600"
          >
            View full catalog
            <ArrowRightIcon className="h-4 w-4" />
          </Link>
        </div>

        {!isAuthenticated ? (
          <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-xs sm:p-10">
            <h3 className="text-lg font-semibold text-slate-900">
              Sign in to explore live featured products
            </h3>
            <p className="mx-auto mt-2 max-w-md text-sm text-slate-600">
              Catalog routes are protected by JWT authentication. Sign in with your buyer or seller
              account to view live products from the store.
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
        ) : loading ? (
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[0, 1, 2, 3].map((item) => (
              <div
                key={item}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 shadow-xs"
              >
                <div className="aspect-[4/3] animate-pulse rounded-xl bg-slate-200" />
                <div className="mt-4 h-4 w-3/4 animate-pulse rounded bg-slate-200" />
                <div className="mt-3 h-5 w-1/3 animate-pulse rounded bg-slate-200" />
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="mt-8 rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
            {error}
          </div>
        ) : featured.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-xs">
            <p className="text-sm text-slate-600">No products have been published yet.</p>
            {isSellerOrAdmin ? (
              <Link
                to="/manage"
                className="mt-4 inline-flex rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-700"
              >
                Add your first product
              </Link>
            ) : null}
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {featured.map((item) => (
              <ProductCard key={item._id} product={item} />
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
