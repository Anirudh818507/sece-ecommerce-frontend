import { Link } from 'react-router-dom'

export default function Prcing() {
  const tiers = [
    {
      name: 'Buyer Account',
      price: '$0',
      description: 'Browse the full verified product catalog with search and sorting.',
      cta: 'Register as Buyer',
      to: '/register',
      featured: false,
    },
    {
      name: 'Seller Account',
      price: '$0',
      description: 'Publish, update, and manage your own products in the live marketplace.',
      cta: 'Start Selling',
      to: '/register',
      featured: true,
    },
  ]

  return (
    <section className="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="text-center">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          Simple, Transparent Access
        </h1>
        <p className="mt-2 text-sm text-slate-600 sm:text-base">
          Choose the role that fits how you use SECE Store.
        </p>
      </div>

      <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2">
        {tiers.map((tier) => (
          <div
            key={tier.name}
            className={`flex flex-col justify-between rounded-2xl border p-8 shadow-xs ${
              tier.featured
                ? 'border-slate-900 bg-slate-900 text-white'
                : 'border-slate-200 bg-white text-slate-900'
            }`}
          >
            <div>
              <h2 className="text-lg font-semibold">{tier.name}</h2>
              <p className="mt-3 text-4xl font-bold">{tier.price}</p>
              <p
                className={`mt-3 text-sm leading-relaxed ${
                  tier.featured ? 'text-slate-300' : 'text-slate-600'
                }`}
              >
                {tier.description}
              </p>
            </div>

            <Link
              to={tier.to}
              className={`mt-8 inline-flex justify-center rounded-xl px-5 py-2.5 text-sm font-semibold transition-colors ${
                tier.featured
                  ? 'bg-white text-slate-900 hover:bg-slate-100'
                  : 'bg-slate-900 text-white hover:bg-slate-700'
              }`}
            >
              {tier.cta}
            </Link>
          </div>
        ))}
      </div>
    </section>
  )
}
