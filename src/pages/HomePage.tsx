import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  CalendarCheck,
  Clock,
  MapPin,
  Phone,
  Sparkles,
  Star,
} from 'lucide-react'
import { GoogleReviewsSection } from '../components/GoogleReviewsSection'
import { ServiceCard } from '../components/ServiceCard'
import { StaffAvatar } from '../components/StaffAvatar'
import { GALLERY_ITEMS, SALON_PROFILE } from '../data/seed'
import { useSalon } from '../context/SalonContext'

export function HomePage() {
  const { services, staff, settings, toggleDraftService, setDraftStaff, bookingDraft } = useSalon()
  const navigate = useNavigate()

  const activeServices = services.filter((s) => s.is_active)
  const trendingServices = activeServices.filter((s) => s.is_trending).slice(0, 4)
  const displayTrending =
    trendingServices.length > 0 ? trendingServices : activeServices.slice(0, 4)

  const activeStaff = staff.filter((s) => s.is_active)

  const handleBookWithStaff = (staffId: string) => {
    setDraftStaff(staffId)
    navigate('/book')
  }

  return (
    <div>
      {/* Hero Section */}
      <section className="relative bg-white border-b border-slate-200/70 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-6 animate-fade-up">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#FAF9F6] border border-[#C59D5F]/40 text-xs font-semibold text-[#1E293B] mb-6">
                <Star className="w-3.5 h-3.5 fill-[#C59D5F] text-[#C59D5F]" />
                <span className="tabular-nums">
                  {Number(settings.overall_rating).toFixed(1)} Rated on Google · Mhow
                </span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-[3.4rem] font-extrabold text-[#1E293B] leading-[1.08] text-balance">
                Reborn Unisex Salon — Cuts, Colour, Skin &amp; Bridal
              </h1>

              <p className="mt-5 text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
                Complete unisex salon &amp; academy in Mhow—from ₹250 precision haircuts and
                L&apos;Oréal Majirel/INOA colour to Korean Glass Skin facials, nail extensions,
                mehndi, tattoos, and bridal packages.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <Link
                  to="/book"
                  className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-xl bg-[#0F766E] hover:bg-[#0D655E] text-white font-semibold shadow-sm transition-all"
                >
                  <CalendarCheck className="w-4.5 h-4.5" />
                  Book Appointment
                </Link>
                <Link
                  to="/services"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#FAF9F6] hover:bg-white border border-slate-200 hover:border-[#C59D5F] text-[#1E293B] font-semibold transition-colors"
                >
                  View Menu &amp; Pricing
                  <ArrowRight className="w-4 h-4 text-[#C59D5F]" />
                </Link>
              </div>

              <div className="mt-10 pt-8 border-t border-slate-200/80 grid grid-cols-3 gap-6 max-w-md">
                <div>
                  <p className="text-xl font-bold text-[#1E293B] tabular-nums">10 AM – 9 PM</p>
                  <p className="text-xs text-slate-500 mt-0.5">Open 7 days</p>
                </div>
                <div>
                  <p className="text-xl font-bold text-[#1E293B] tabular-nums">
                    {activeStaff.length} Specialists
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">Master stylists</p>
                </div>
                <div>
                  <p className="text-xl font-bold text-[#1E293B]">Instant</p>
                  <p className="text-xs text-slate-500 mt-0.5">Live slot booking</p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative rounded-2xl overflow-hidden border border-slate-200 shadow-xl shadow-slate-900/5 aspect-[4/3]">
                <img
                  src="/images/hero-bright.jpg"
                  alt="Reborn Unisex Salon sunlit styling studio"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-x-4 bottom-4 bg-white/92 backdrop-blur-md border border-slate-200/80 rounded-xl p-4 flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-bold text-[#1E293B]">
                      O3+ Facial &amp; O3+ D-Tan Combo
                    </p>
                    <p className="text-xs text-slate-600 mt-0.5">
                      Brightening O3+ Facial + D-Tan at ₹3,500 · Save ₹500
                    </p>
                  </div>
                  <Link
                    to="/offers"
                    className="shrink-0 px-3.5 py-2 rounded-lg bg-[#C59D5F] hover:bg-[#b58d50] text-white text-xs font-semibold transition-colors"
                  >
                    Claim Offer
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Trending Services */}
      <section className="py-16 md:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold text-[#1E293B]">
                Signature &amp; Trending Services
              </h2>
              <p className="mt-2 text-slate-600">
                Transparent INR pricing with consultation and botanical aftercare included.
              </p>
            </div>
            <Link
              to="/services"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F766E] hover:underline"
            >
              Browse full menu ({activeServices.length})
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {displayTrending.map((srv) => {
              const isSelected = bookingDraft.serviceIds.includes(srv.id)
              return (
                <ServiceCard
                  key={srv.id}
                  service={srv}
                  isSelected={isSelected}
                  surface="white"
                  actionLabel="Book Service"
                  selectedLabel="Selected · Book"
                  onAction={(service) => {
                    if (!isSelected) toggleDraftService(service.id)
                    navigate('/book')
                  }}
                />
              )
            })}
          </div>
        </div>
      </section>

      {/* Featured Stylists / Staff Showcase */}
      <section className="py-16 md:py-20 bg-white border-t border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold text-[#1E293B]">
                Meet Our Stylists &amp; Specialists
              </h2>
              <p className="mt-2 text-slate-600">
                Handpicked senior artists in precision hair design, dermal aesthetics, and grooming.
              </p>
            </div>
            <Link
              to="/team"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F766E] hover:underline"
            >
              View full team schedule
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {activeStaff.map((member) => {
              const firstName = member.name.split(' ')[0]
              return (
                <div
                  key={member.id}
                  className="bg-[#FAF9F6] border border-slate-200/80 rounded-xl overflow-hidden flex flex-col justify-between transition-all hover:border-[#C59D5F]/60"
                >
                  <div>
                    <div className="aspect-[4/3] overflow-hidden bg-slate-100">
                      <StaffAvatar
                        name={member.name}
                        src={member.avatar_url}
                        className="w-full h-full"
                      />
                    </div>
                    <div className="p-5">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-lg font-bold text-[#1E293B]">{member.name}</h3>
                        <span className="text-xs font-semibold text-[#0F766E] bg-[#0F766E]/10 px-2 py-0.5 rounded-md tabular-nums">
                          {member.experience_years}+ yrs
                        </span>
                      </div>
                      <p className="text-sm font-medium text-[#C59D5F] mt-0.5">{member.role}</p>
                      <p className="text-xs text-slate-600 mt-2.5 leading-relaxed">
                        {member.specialty}
                      </p>
                    </div>
                  </div>

                  <div className="px-5 pb-5">
                    <button
                      type="button"
                      onClick={() => handleBookWithStaff(member.id)}
                      className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white hover:bg-[#0F766E] text-[#1E293B] hover:text-white border border-slate-200 hover:border-[#0F766E] text-sm font-semibold transition-colors cursor-pointer"
                    >
                      Book with {firstName}
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* Live Google Reviews */}
      <GoogleReviewsSection />

      {/* Interior Gallery Preview & Quick Location */}
      <section className="py-16 md:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-5">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F766E] bg-[#0F766E]/10 px-3 py-1 rounded-full mb-4">
                <Sparkles className="w-3.5 h-3.5" />
                Reborn Mhow Studio
              </div>
              <h2 className="text-3xl font-bold text-[#1E293B]">
                Designed for Calm, Light &amp; Craft
              </h2>
              <p className="mt-3 text-slate-600 leading-relaxed">
                Visit Reborn Unisex Salon &amp; Academy in Mhow for hair styling, scalp spas,
                advanced device facials, nail art, bridal makeovers, mehndi, and permanent tattoos.
              </p>

              <div className="mt-6 space-y-3 text-sm text-slate-700">
                <div className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-[#C59D5F] mt-0.5 shrink-0" />
                  <span>{SALON_PROFILE.address}</span>
                </div>
                <div className="flex items-start gap-2.5">
                  <Clock className="w-4 h-4 text-[#C59D5F] mt-0.5 shrink-0" />
                  <span>{SALON_PROFILE.hoursDisplay}</span>
                </div>
                <div className="flex items-start gap-2.5">
                  <Phone className="w-4 h-4 text-[#C59D5F] mt-0.5 shrink-0" />
                  <a href={`tel:+${SALON_PROFILE.phoneRaw}`} className="font-semibold hover:text-[#0F766E]">
                    {SALON_PROFILE.phoneDisplay}
                  </a>
                </div>
              </div>

              <div className="mt-7 flex flex-wrap gap-3">
                <Link
                  to="/gallery"
                  className="px-5 py-2.5 rounded-xl bg-white border border-slate-200 hover:border-[#C59D5F] text-sm font-semibold text-[#1E293B]"
                >
                  Explore Lookbook
                </Link>
                <Link
                  to="/contact"
                  className="px-5 py-2.5 rounded-xl bg-[#0F766E] hover:bg-[#0D655E] text-sm font-semibold text-white"
                >
                  Directions &amp; Map
                </Link>
              </div>
            </div>

            <div className="lg:col-span-7 grid grid-cols-2 gap-4">
              {GALLERY_ITEMS.slice(0, 4).map((item) => (
                <Link
                  key={item.id}
                  to="/gallery"
                  className="group relative rounded-xl overflow-hidden border border-slate-200 aspect-[4/3] bg-white"
                >
                  <img
                    src={item.image_url}
                    alt={item.title}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    loading="lazy"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-900/75 via-slate-900/30 to-transparent p-3.5">
                    <p className="text-xs font-semibold text-[#FDE68A]">{item.category}</p>
                    <p className="text-sm font-bold text-white leading-tight">{item.title}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
