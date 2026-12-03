import { useNavigate } from 'react-router-dom'
import { ArrowRight, Calendar, Sparkles, Tag } from 'lucide-react'
import { useSalon } from '../context/SalonContext'
import { formatDateReadable, formatINR } from '../lib/formatters'
import type { Offer } from '../types'

export function OffersPage() {
  const { offers, services, claimOfferIntoDraft } = useSalon()
  const navigate = useNavigate()

  const activeOffers = offers.filter((o) => o.is_active)

  const handleClaim = (offer: Offer) => {
    claimOfferIntoDraft(offer)
    navigate('/book')
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16">
      <div className="max-w-2xl mb-10">
        <h1 className="text-3xl md:text-4xl font-extrabold text-[#1E293B]">
          Combo Packages &amp; Seasonal Offers
        </h1>
        <p className="mt-2 text-slate-600">
          Curated hair, skin, and grooming pairings with transparent savings. Claim any package to
          pre-load it into your online booking.
        </p>
      </div>

      {activeOffers.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center">
          <p className="text-lg font-bold text-[#1E293B]">No active seasonal offers right now</p>
          <p className="text-sm text-slate-600 mt-1">
            Check back soon or explore our individual services menu.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {activeOffers.map((offer) => {
            const includedServices = services.filter((s) => offer.service_ids.includes(s.id))
            const savings = Math.max(0, offer.original_price - offer.discount_price)

            return (
              <article
                key={offer.id}
                className="bg-white border border-slate-200/90 rounded-2xl p-6 flex flex-col justify-between transition-all hover:border-[#C59D5F]/70 hover:shadow-md"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full bg-[#C59D5F]/15 text-[#8A672F]">
                      <Tag className="w-3.5 h-3.5" />
                      {offer.tag}
                    </span>
                    {savings > 0 && (
                      <span className="text-xs font-semibold text-[#0F766E] tabular-nums">
                        You save {formatINR(savings)}
                      </span>
                    )}
                  </div>

                  <h2 className="text-xl font-bold text-[#1E293B]">{offer.title}</h2>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">{offer.description}</p>

                  {includedServices.length > 0 && (
                    <div className="mt-4 pt-4 border-t border-slate-100">
                      <p className="text-xs font-semibold text-slate-500 mb-2">Includes:</p>
                      <ul className="space-y-1.5">
                        {includedServices.map((srv) => (
                          <li
                            key={srv.id}
                            className="text-xs font-medium text-[#1E293B] flex items-center gap-2"
                          >
                            <Sparkles className="w-3.5 h-3.5 text-[#C59D5F] shrink-0" />
                            <span>{srv.name}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>

                <div className="mt-6 pt-4 border-t border-slate-100">
                  <div className="flex items-baseline justify-between gap-2 mb-4">
                    <div className="flex items-baseline gap-2.5">
                      <span className="text-2xl font-extrabold text-[#1E293B] tabular-nums">
                        {formatINR(offer.discount_price)}
                      </span>
                      {offer.original_price > offer.discount_price && (
                        <span className="text-sm text-slate-400 line-through tabular-nums">
                          {formatINR(offer.original_price)}
                        </span>
                      )}
                    </div>

                    <span className="inline-flex items-center gap-1 text-[11px] text-slate-500 tabular-nums">
                      <Calendar className="w-3 h-3" />
                      Till {formatDateReadable(offer.valid_till)}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleClaim(offer)}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#0F766E] hover:bg-[#0D655E] text-white text-sm font-semibold transition-colors cursor-pointer"
                  >
                    Claim Offer
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </article>
            )
          })}
        </div>
      )}
    </div>
  )
}
