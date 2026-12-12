import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  createProduct,
  deleteProduct,
  fetchProducts,
  updateProduct,
} from './config/api'
import { useAuth } from './context/AuthContext'
import { formatPrice } from './utils/format'
import ProductCard from './components/ProductCard'
import ProductFormModal from './components/ProductFormModal'
import ConfirmDialog from './components/ConfirmDialog'
import { PencilIcon, PlusIcon, SearchIcon, ShieldIcon, TrashIcon } from './components/Icons'

export default function ManageProducts() {
  const { user, token, isAuthenticated, isSellerOrAdmin, logout } = useAuth()

  const [refreshTick, setRefreshTick] = useState(0)
  const [catalog, setCatalog] = useState({ token: null, tick: -1, items: [], error: '' })
  const [actionError, setActionError] = useState('')
  const [banner, setBanner] = useState('')
  const [search, setSearch] = useState('')

  const [modalOpen, setModalOpen] = useState(false)
  const [modalMode, setModalMode] = useState('create')
  const [editingProduct, setEditingProduct] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [modalError, setModalError] = useState('')

  const [deletingProduct, setDeletingProduct] = useState(null)
  const [deleteLoading, setDeleteLoading] = useState(false)

  useEffect(() => {
    if (!isAuthenticated || !isSellerOrAdmin || !token) return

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
            error: 'Session expired. Please sign in again.',
          })
          return
        }
        setCatalog({
          token,
          tick: refreshTick,
          items: [],
          error: err.message || 'Unable to load catalog.',
        })
      })

    return () => controller.abort()
  }, [isAuthenticated, isSellerOrAdmin, token, refreshTick, logout])

  const loading =
    isAuthenticated && isSellerOrAdmin && (catalog.token !== token || catalog.tick !== refreshTick)
  const products = useMemo(
    () => (isAuthenticated && isSellerOrAdmin ? catalog.items : []),
    [isAuthenticated, isSellerOrAdmin, catalog.items]
  )
  const error = actionError || catalog.error

  const canModify = useCallback(
    (item) => user?.role === 'admin' || item.sellerId === user?.sub,
    [user]
  )

  const manageableCount = useMemo(
    () => products.filter((item) => canModify(item)).length,
    [products, canModify]
  )

  const filteredProducts = useMemo(() => {
    const query = search.trim().toLowerCase()
    return query
      ? products.filter((item) => item.title?.toLowerCase().includes(query))
      : products
  }, [products, search])

  const openCreateModal = () => {
    setModalMode('create')
    setEditingProduct(null)
    setModalError('')
    setModalOpen(true)
  }

  const openEditModal = (item) => {
    setModalMode('edit')
    setEditingProduct(item)
    setModalError('')
    setModalOpen(true)
  }

  const handleSaveProduct = async (formData) => {
    setSubmitting(true)
    setModalError('')
    setActionError('')
    setBanner('')
    try {
      if (modalMode === 'edit' && editingProduct) {
        const res = await updateProduct(editingProduct._id, formData)
        if (res?.product) {
          setCatalog((prev) => ({
            ...prev,
            items: prev.items.map((item) =>
              item._id === editingProduct._id ? res.product : item
            ),
          }))
        } else {
          setRefreshTick((t) => t + 1)
        }
        setBanner(res?.msg || 'Product updated successfully.')
      } else {
        const res = await createProduct(formData)
        if (res?.product) {
          setCatalog((prev) => ({
            ...prev,
            items: [res.product, ...prev.items],
          }))
        } else {
          setRefreshTick((t) => t + 1)
        }
        setBanner(res?.msg || 'Product created successfully.')
      }
      setModalOpen(false)
    } catch (err) {
      setModalError(err.message || 'Failed to save product.')
    } finally {
      setSubmitting(false)
    }
  }

  const handleConfirmDelete = async () => {
    if (!deletingProduct) return
    setDeleteLoading(true)
    setBanner('')
    setActionError('')
    try {
      const res = await deleteProduct(deletingProduct._id)
      const deletedId = deletingProduct._id
      setCatalog((prev) => ({
        ...prev,
        items: prev.items.filter((item) => item._id !== deletedId),
      }))
      setBanner(res?.msg || 'Product deleted successfully.')
      setDeletingProduct(null)
    } catch (err) {
      setActionError(err.message || 'Unable to delete product.')
      setDeletingProduct(null)
    } finally {
      setDeleteLoading(false)
    }
  }

  if (!isAuthenticated) {
    return (
      <section className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-10 shadow-xs">
          <h1 className="text-2xl font-bold text-slate-900">Seller &amp; Admin Console</h1>
          <p className="mt-2 text-sm text-slate-600">
            Please sign in with a seller or admin account to create, edit, or delete products.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link
              to="/login"
              className="rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-700"
            >
              Sign in
            </Link>
            <Link
              to="/register"
              className="rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Register as Seller
            </Link>
          </div>
        </div>
      </section>
    )
  }

  if (!isSellerOrAdmin) {
    return (
      <section className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-10 shadow-xs">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
            <ShieldIcon className="h-6 w-6" />
          </div>
          <h1 className="mt-4 text-2xl font-bold text-slate-900">Access Restricted</h1>
          <p className="mt-2 text-sm text-slate-600">
            Your account role is <span className="font-semibold uppercase">{user.role}</span>. Only{' '}
            <span className="font-semibold">seller</span> or{' '}
            <span className="font-semibold">admin</span> accounts can manage catalog products.
          </p>
          <Link
            to="/products"
            className="mt-6 inline-flex rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-700"
          >
            Back to Products
          </Link>
        </div>
      </section>
    )
  }

  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">Manage Catalog</h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Signed in as <span className="font-medium text-slate-800">{user.email}</span> (
            <span className="uppercase">{user.role}</span>)
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-slate-700"
        >
          <PlusIcon className="h-4 w-4" />
          Add Product
        </button>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
            Catalog Listings
          </p>
          <p className="mt-2 text-2xl font-bold text-slate-900">{products.length}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
            Managed By You
          </p>
          <p className="mt-2 text-2xl font-bold text-slate-900">{manageableCount}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
            Manageable Value
          </p>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {formatPrice(
              products
                .filter((item) => canModify(item))
                .reduce((sum, item) => sum + Number(item.price || 0), 0)
            )}
          </p>
        </div>
      </div>

      {banner ? (
        <div
          role="status"
          className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700"
        >
          {banner}
        </div>
      ) : null}

      {error ? (
        <div
          role="alert"
          className="mt-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700"
        >
          {error}
        </div>
      ) : null}

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-sm">
          <SearchIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter catalog..."
            aria-label="Filter catalog products"
            className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/10"
          />
        </div>
      </div>

      {loading ? (
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2].map((idx) => (
            <div
              key={idx}
              className="overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 shadow-xs"
            >
              <div className="aspect-[4/3] animate-pulse rounded-xl bg-slate-200" />
              <div className="mt-4 h-4 w-2/3 animate-pulse rounded bg-slate-200" />
              <div className="mt-3 h-5 w-1/3 animate-pulse rounded bg-slate-200" />
            </div>
          ))}
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-xs">
          <p className="text-base font-semibold text-slate-900">No products found</p>
          <p className="mt-1.5 text-sm text-slate-600">
            {search ? 'Try clearing your filter.' : 'Click "Add Product" to create your first listing.'}
          </p>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredProducts.map((item) => {
            const allowed = canModify(item)
            return (
              <ProductCard
                key={item._id}
                product={item}
                actions={
                  allowed ? (
                    <>
                      <button
                        type="button"
                        onClick={() => openEditModal(item)}
                        aria-label={`Edit ${item.title}`}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50"
                      >
                        <PencilIcon className="h-3.5 w-3.5" />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeletingProduct(item)}
                        aria-label={`Delete ${item.title}`}
                        className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-2.5 py-1.5 text-xs font-medium text-red-700 transition-colors hover:bg-red-100"
                      >
                        <TrashIcon className="h-3.5 w-3.5" />
                        Delete
                      </button>
                    </>
                  ) : (
                    <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-medium text-slate-500">
                      Other seller
                    </span>
                  )
                }
              />
            )
          })}
        </div>
      )}

      {modalOpen ? (
        <ProductFormModal
          key={`${modalMode}-${editingProduct?._id ?? 'new'}`}
          open={modalOpen}
          mode={modalMode}
          initialProduct={editingProduct}
          submitting={submitting}
          serverError={modalError}
          onSubmit={handleSaveProduct}
          onClose={() => setModalOpen(false)}
        />
      ) : null}

      <ConfirmDialog
        open={Boolean(deletingProduct)}
        title="Delete product?"
        description={
          deletingProduct
            ? `Are you sure you want to permanently remove "${deletingProduct.title}" from the catalog? This action cannot be undone.`
            : ''
        }
        loading={deleteLoading}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeletingProduct(null)}
      />
    </section>
  )
}
