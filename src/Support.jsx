import { Link } from 'react-router-dom'

export default function Support() {
  return (
    <section className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-xs sm:p-10">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Account &amp; Store Support
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          Need help signing in, creating a seller account, or managing your catalog listings? Use
          the quick actions below.
        </p>

        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Link
            to="/login"
            className="rounded-xl border border-slate-200 p-4 transition-colors hover:border-slate-300 hover:bg-slate-50"
          >
            <h2 className="text-sm font-semibold text-slate-900">Sign In</h2>
            <p className="mt-1 text-xs text-slate-600">Access your buyer or seller session.</p>
          </Link>
          <Link
            to="/register"
            className="rounded-xl border border-slate-200 p-4 transition-colors hover:border-slate-300 hover:bg-slate-50"
          >
            <h2 className="text-sm font-semibold text-slate-900">Register</h2>
            <p className="mt-1 text-xs text-slate-600">Create a new buyer or seller account.</p>
          </Link>
          <Link
            to="/manage"
            className="rounded-xl border border-slate-200 p-4 transition-colors hover:border-slate-300 hover:bg-slate-50"
          >
            <h2 className="text-sm font-semibold text-slate-900">Manage Catalog</h2>
            <p className="mt-1 text-xs text-slate-600">Create, edit, or delete products.</p>
          </Link>
        </div>
      </div>
    </section>
  )
}
