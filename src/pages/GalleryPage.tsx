import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronLeft, ChevronRight, Maximize2, X } from 'lucide-react'
import { GALLERY_ITEMS } from '../data/seed'
import type { GalleryItem } from '../types'

const FILTERS: Array<'All' | GalleryItem['category']> = [
  'All',
  'Hair',
  'Skin',
  'Ambience',
  'Transformations',
]

export function GalleryPage() {
  const [activeFilter, setActiveFilter] = useState<'All' | GalleryItem['category']>('All')
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null)

  const filtered =
    activeFilter === 'All'
      ? GALLERY_ITEMS
      : GALLERY_ITEMS.filter((item) => item.category === activeFilter)

  useEffect(() => {
    if (lightboxIndex === null) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIndex(null)
      if (e.key === 'ArrowRight') setLightboxIndex((i) => (i === null ? null : (i + 1) % filtered.length))
      if (e.key === 'ArrowLeft')
        setLightboxIndex((i) => (i === null ? null : (i - 1 + filtered.length) % filtered.length))
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [lightboxIndex, filtered.length])

  const activeItem = lightboxIndex !== null ? filtered[lightboxIndex] : null

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
        <div>
          <h1 className="text-3xl md:text-4xl font-extrabold text-[#1E293B]">
            Lookbook &amp; Studio Gallery
          </h1>
          <p className="mt-2 text-slate-600 max-w-xl">
            Explore our Mhow styling floor, precision hair colour work, bridal artistry, and dermal
            sanctuary.
          </p>
        </div>

        <Link
          to="/offers"
          className="inline-flex items-center justify-center px-4 py-2.5 rounded-xl bg-white border border-slate-200 hover:border-[#C59D5F] text-sm font-semibold text-[#1E293B] self-start"
        >
          View Seasonal Combos
        </Link>
      </div>

      {/* Category Filter */}
      <div className="flex items-center gap-2 overflow-x-auto pb-3 mb-8">
        {FILTERS.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => {
              setActiveFilter(cat)
              setLightboxIndex(null)
            }}
            className={`shrink-0 px-4 py-2 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
              activeFilter === cat
                ? 'bg-[#0F766E] text-white'
                : 'bg-white border border-slate-200 text-slate-600 hover:text-[#1E293B] hover:border-[#C59D5F]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Gallery Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map((item, idx) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setLightboxIndex(idx)}
            className="group text-left bg-white border border-slate-200/90 rounded-2xl overflow-hidden transition-all hover:border-[#C59D5F]/70 hover:shadow-md cursor-pointer"
          >
            <div className="relative aspect-[4/3] overflow-hidden bg-[#FAF9F6]">
              <img
                src={item.image_url}
                alt={item.title}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                loading="lazy"
              />
              <span className="absolute top-3 right-3 w-8 h-8 rounded-lg bg-white/90 backdrop-blur-sm text-[#1E293B] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                <Maximize2 className="w-4 h-4" />
              </span>
            </div>
            <div className="p-5">
              <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-md bg-[#FAF9F6] border border-slate-200 text-[#0F766E]">
                {item.category}
              </span>
              <h2 className="mt-2.5 text-lg font-bold text-[#1E293B]">{item.title}</h2>
              <p className="mt-1 text-sm text-slate-600 leading-relaxed">{item.caption}</p>
            </div>
          </button>
        ))}
      </div>

      {/* Lightbox Modal */}
      {activeItem && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setLightboxIndex(null)}
        >
          <div
            className="relative max-w-4xl w-full bg-white rounded-2xl overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLightboxIndex(null)}
              aria-label="Close lightbox"
              className="absolute top-3 right-3 z-10 w-10 h-10 rounded-full bg-white/90 text-[#1E293B] flex items-center justify-center shadow hover:bg-white cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="relative bg-slate-900 aspect-[16/10]">
              <img
                src={activeItem.image_url}
                alt={activeItem.title}
                className="w-full h-full object-contain"
              />
              {filtered.length > 1 && (
                <>
                  <button
                    type="button"
                    aria-label="Previous image"
                    onClick={() =>
                      setLightboxIndex((i) =>
                        i === null ? 0 : (i - 1 + filtered.length) % filtered.length
                      )
                    }
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/90 text-[#1E293B] flex items-center justify-center shadow hover:bg-white cursor-pointer"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next image"
                    onClick={() =>
                      setLightboxIndex((i) => (i === null ? 0 : (i + 1) % filtered.length))
                    }
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/90 text-[#1E293B] flex items-center justify-center shadow hover:bg-white cursor-pointer"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </>
              )}
            </div>

            <div className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="text-xs font-semibold text-[#0F766E]">{activeItem.category}</span>
                <h3 className="text-xl font-bold text-[#1E293B]">{activeItem.title}</h3>
                <p className="text-sm text-slate-600 mt-1">{activeItem.caption}</p>
                <p className="text-xs text-[#C59D5F] font-medium mt-1.5">
                  {activeItem.stylist_note}
                </p>
              </div>
              <Link
                to="/book"
                className="shrink-0 px-5 py-2.5 rounded-xl bg-[#0F766E] hover:bg-[#0D655E] text-white text-sm font-semibold text-center"
              >
                Book This Look
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
