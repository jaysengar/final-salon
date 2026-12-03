import { BadgeCheck, Star } from 'lucide-react'
import { useSalon } from '../context/SalonContext'

export function GoogleReviewsSection() {
  const { reviews, settings } = useSalon()

  const lastSynced = settings.last_reviews_sync
    ? new Date(settings.last_reviews_sync).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      })
    : 'Recently'

  return (
    <section className="py-16 md:py-20 bg-white border-y border-slate-200/70">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <h2 className="text-3xl md:text-4xl font-bold text-[#1E293B]">
              Verified Client Reviews
            </h2>
            <p className="mt-2 text-slate-600 max-w-xl">
              Live Google Business Profile feedback cached seamlessly for instant loading.
            </p>
          </div>

          <div className="inline-flex items-center gap-4 bg-[#FAF9F6] border border-slate-200 rounded-xl px-5 py-3.5 self-start md:self-auto">
            <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-white border border-slate-200 font-display font-extrabold text-lg text-[#1E293B]">
              G
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-xl font-bold text-[#1E293B] tabular-nums">
                  {Number(settings.overall_rating).toFixed(1)}
                </span>
                <div className="flex items-center text-[#C59D5F]">
                  {Array.from({ length: 5 }).map((_, idx) => (
                    <Star key={idx} className="w-4 h-4 fill-[#C59D5F] text-[#C59D5F]" />
                  ))}
                </div>
              </div>
              <p className="text-xs text-slate-600 tabular-nums">
                Based on {settings.total_review_count}+ Google Reviews · Synced {lastSynced}
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {reviews.slice(0, 4).map((rev) => {
            const initial = rev.author_name.charAt(0).toUpperCase()
            return (
              <article
                key={rev.id}
                className="bg-[#FAF9F6] border border-slate-200/80 rounded-xl p-6 flex flex-col justify-between transition-colors hover:border-[#C59D5F]/50"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <div className="flex items-center gap-1 text-[#C59D5F]">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={`w-4 h-4 ${
                            i < Math.round(rev.rating)
                              ? 'fill-[#C59D5F] text-[#C59D5F]'
                              : 'text-slate-300'
                          }`}
                        />
                      ))}
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-[#0F766E]">
                      <BadgeCheck className="w-3.5 h-3.5" />
                      Google
                    </span>
                  </div>

                  <p className="text-sm leading-relaxed text-slate-700">“{rev.text}”</p>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-200/70 flex items-center gap-3">
                  {rev.author_photo ? (
                    <img
                      src={rev.author_photo}
                      alt={rev.author_name}
                      className="w-9 h-9 rounded-full object-cover border border-slate-200"
                    />
                  ) : (
                    <div className="w-9 h-9 rounded-full bg-[#0F766E]/10 text-[#0F766E] font-semibold text-sm flex items-center justify-center">
                      {initial}
                    </div>
                  )}
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#1E293B] truncate">
                      {rev.author_name}
                    </p>
                    <p className="text-xs text-slate-500">{rev.relative_time}</p>
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}
