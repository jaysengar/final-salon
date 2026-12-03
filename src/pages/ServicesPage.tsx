import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Search } from 'lucide-react'
import { ServiceCard } from '../components/ServiceCard'
import { useSalon } from '../context/SalonContext'
import { REBORN_CATEGORIES } from '../data/rebornServices'
import { formatDuration, formatINR } from '../lib/formatters'
import type { ServiceCategory } from '../types'

const CATEGORIES: Array<'All' | ServiceCategory> = ['All', ...REBORN_CATEGORIES]

export function ServicesPage() {
  const { services, bookingDraft, toggleDraftService } = useSalon()
  const [selectedCategory, setSelectedCategory] = useState<'All' | ServiceCategory>('All')
  const [searchQuery, setSearchQuery] = useState('')

  const activeServices = useMemo(() => services.filter((s) => s.is_active), [services])

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return activeServices.filter((s) => {
      const matchCat = selectedCategory === 'All' || s.category === selectedCategory
      const matchSearch =
        !q ||
        s.name.toLowerCase().includes(q) ||
        s.description.toLowerCase().includes(q) ||
        s.category.toLowerCase().includes(q) ||
        (s.subcategory || '').toLowerCase().includes(q)
      return matchCat && matchSearch
    })
  }, [activeServices, selectedCategory, searchQuery])

  const selectedSummary = useMemo(() => {
    const selected = activeServices.filter((s) => bookingDraft.serviceIds.includes(s.id))
    return {
      count: selected.length,
      price: selected.reduce((sum, s) => sum + s.price_inr, 0),
      duration: selected.reduce((sum, s) => sum + s.duration_mins, 0),
      hasVariable: selected.some(
        (s) => s.price_qualifier === 'from' || s.price_qualifier === 'custom_quote'
      ),
    }
  }, [activeServices, bookingDraft.serviceIds])

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
        <div>
          <h1 className="text-3xl md:text-4xl font-extrabold text-[#1E293B]">
            Services &amp; Pricing Menu
          </h1>
          <p className="mt-2 text-slate-600 max-w-2xl">
            Complete Reborn Unisex Salon menu ({activeServices.length} services &amp; packages).
            “From” indicates a starting price confirmed before service.
          </p>
        </div>

        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search haircut, INOA, Korean facial, mehndi..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-slate-200 text-sm text-[#1E293B] placeholder:text-slate-400 focus:border-[#0F766E] focus:outline-none"
          />
        </div>
      </div>

      {/* Category Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-3 mb-8">
        {CATEGORIES.map((cat) => {
          const active = selectedCategory === cat
          const count =
            cat === 'All'
              ? activeServices.length
              : activeServices.filter((s) => s.category === cat).length
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`shrink-0 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                active
                  ? 'bg-[#0F766E] text-white'
                  : 'bg-white border border-slate-200 text-slate-600 hover:text-[#1E293B] hover:border-[#C59D5F]'
              }`}
            >
              {cat} <span className="opacity-75 tabular-nums">({count})</span>
            </button>
          )
        })}
      </div>

      {/* Service Grid */}
      {filtered.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center">
          <p className="text-lg font-bold text-[#1E293B]">No matching services found</p>
          <p className="text-sm text-slate-600 mt-1">
            Try clearing your search or switching back to “All” categories.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('All')
              setSearchQuery('')
            }}
            className="mt-4 px-4 py-2 rounded-xl bg-[#FAF9F6] border border-slate-200 text-sm font-semibold text-[#1E293B] cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {filtered.map((srv) => (
            <ServiceCard
              key={srv.id}
              service={srv}
              isSelected={bookingDraft.serviceIds.includes(srv.id)}
              surface="white"
              actionLabel="Add to Booking"
              selectedLabel="Added to Booking"
              onAction={(service) => toggleDraftService(service.id)}
            />
          ))}
        </div>
      )}

      {/* Sticky Multi-Service Booking Summary Bar */}
      {selectedSummary.count > 0 && (
        <div className="sticky bottom-20 md:bottom-6 mt-10 z-30">
          <div className="max-w-3xl mx-auto bg-[#1E293B] text-white rounded-2xl px-6 py-4 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="px-3 py-1.5 rounded-lg bg-[#C59D5F] text-white text-sm font-bold tabular-nums">
                {selectedSummary.count} Selected
              </div>
              <div>
                <p className="text-base font-bold tabular-nums">
                  Est. Total: {formatINR(selectedSummary.price)}
                  {selectedSummary.hasVariable ? '+' : ''}
                </p>
                <p className="text-xs text-slate-300 tabular-nums">
                  Est. Duration: {formatDuration(selectedSummary.duration)}
                </p>
              </div>
            </div>

            <Link
              to="/book"
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#0F766E] hover:bg-[#0D655E] text-white text-sm font-semibold transition-colors"
            >
              Choose Stylist &amp; Time
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      )}
    </div>
  )
}
