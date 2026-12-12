import { Link } from 'react-router-dom'
import { BagIcon } from './components/Icons'

export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-3">
            <Link to="/" className="inline-flex items-center gap-2.5 text-slate-900">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900 text-white">
                <BagIcon className="h-4 w-4" />
              </span>
              <span className="text-base font-bold tracking-tight">SECE Store</span>
            </Link>
            <p className="text-sm leading-relaxed text-slate-500">
              Curated modern essentials with verified seller listings and secure JWT-authenticated commerce.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-900">
              Marketplace
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-600">
              <li>
                <Link to="/products" className="transition-colors hover:text-slate-900">
                  Browse Products
                </Link>
              </li>
              <li>
                <Link to="/manage" className="transition-colors hover:text-slate-900">
                  Seller Console
                </Link>
              </li>
              <li>
                <Link to="/pricing" className="transition-colors hover:text-slate-900">
                  Seller Plans
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-900">
              Account
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-600">
              <li>
                <Link to="/login" className="transition-colors hover:text-slate-900">
                  Sign In
                </Link>
              </li>
              <li>
                <Link to="/register" className="transition-colors hover:text-slate-900">
                  Create Account
                </Link>
              </li>
              <li>
                <Link to="/support" className="transition-colors hover:text-slate-900">
                  Support
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-900">
              Company
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-600">
              <li>
                <Link to="/about" className="transition-colors hover:text-slate-900">
                  About SECE Store
                </Link>
              </li>
              <li>
                <span className="text-slate-500">Secure REST API + MongoDB Atlas</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-slate-100 pt-6 text-xs text-slate-500 sm:flex-row">
          <p>&copy; {new Date().getFullYear()} SECE Store. All rights reserved.</p>
          <p>Built with React, Vite &amp; Express</p>
        </div>
      </div>
    </footer>
  )
}
