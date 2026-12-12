import { Link } from 'react-router-dom'
import { PackageIcon, ShieldIcon } from './components/Icons'

export default function About() {
  return (
    <section className="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-xs sm:p-12">
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
          About SECE Store
        </span>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          Built for clean, trustworthy online commerce.
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-600">
          SECE Store connects buyers and verified sellers on a streamlined Express, MongoDB Atlas,
          and React platform with strict role-based permissions and clear product presentation.
        </p>

        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6">
            <PackageIcon className="h-6 w-6 text-slate-900" />
            <h2 className="mt-3 text-base font-semibold text-slate-900">Real-Time Catalog</h2>
            <p className="mt-1.5 text-sm text-slate-600">
              Every product shown in the storefront comes straight from the live API without stale
              mock entries.
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6">
            <ShieldIcon className="h-6 w-6 text-slate-900" />
            <h2 className="mt-3 text-base font-semibold text-slate-900">JWT Security</h2>
            <p className="mt-1.5 text-sm text-slate-600">
              Authenticated sessions protect catalog endpoints and enforce seller ownership on edits
              and deletions.
            </p>
          </div>
        </div>

        <div className="mt-8">
          <Link
            to="/products"
            className="inline-flex rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-700"
          >
            Browse Products
          </Link>
        </div>
      </div>
    </section>
  )
}
