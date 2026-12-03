import React from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import {
  CalendarCheck,
  Home,
  Images,
  MapPin,
  MessageCircle,
  Phone,
  Scissors,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react'
import { SALON_PROFILE } from '../data/seed'
import { buildWhatsAppUrl } from '../lib/formatters'
import { useSalon } from '../context/SalonContext'

const NAV_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/services', label: 'Services' },
  { to: '/team', label: 'Our Team' },
  { to: '/gallery', label: 'Gallery' },
  { to: '/offers', label: 'Offers' },
  { to: '/contact', label: 'Contact' },
]

export function Layout({ children }: { children: React.ReactNode }) {
  const { bookingDraft } = useSalon()
  const location = useLocation()
  const isAdminRoute = location.pathname.startsWith('/admin')

  const whatsappQuickUrl = buildWhatsAppUrl(
    SALON_PROFILE.phoneRaw,
    `Hi ${SALON_PROFILE.name}, I would like to inquire about an appointment.`
  )

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F6] text-[#1E293B]">
      {/* Sticky Glassmorphic Top Navbar */}
      <header className="sticky top-0 z-40 bg-white/85 backdrop-blur-md border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2.5 shrink-0">
            <span className="w-9 h-9 rounded-xl bg-[#0F766E] text-white flex items-center justify-center">
              <Scissors className="w-4.5 h-4.5" />
            </span>
            <div className="leading-tight">
              <span className="font-display font-bold text-lg text-[#1E293B] block">
                {SALON_PROFILE.name}
              </span>
              <span className="text-[11px] font-medium text-[#C59D5F] tracking-wide block">
                MHOW · UNISEX SALON &amp; ACADEMY
              </span>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-1" aria-label="Primary Navigation">
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `px-3.5 py-2 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-[#0F766E]/10 text-[#0F766E]'
                      : 'text-slate-600 hover:text-[#1E293B] hover:bg-slate-100/70'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-2.5">
            <Link
              to="/admin"
              className={`hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition-colors ${
                isAdminRoute
                  ? 'bg-[#1E293B] text-white'
                  : 'text-slate-600 hover:text-[#1E293B] hover:bg-slate-100'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              Admin
            </Link>

            <Link
              to="/book"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0F766E] hover:bg-[#0D655E] text-white text-sm font-semibold shadow-sm transition-all active:scale-[0.99]"
            >
              <CalendarCheck className="w-4 h-4" />
              <span>Book Now</span>
              {bookingDraft.serviceIds.length > 0 && (
                <span className="ml-0.5 px-1.5 py-0.5 text-[11px] font-bold rounded-md bg-[#C59D5F] text-white tabular-nums">
                  {bookingDraft.serviceIds.length}
                </span>
              )}
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 pb-20 md:pb-0">{children}</main>

      {/* Footer */}
      {!isAdminRoute && (
        <footer className="bg-white border-t border-slate-200/80 pt-14 pb-24 md:pb-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-10 pb-10 border-b border-slate-200/80">
              <div className="md:col-span-2">
                <div className="flex items-center gap-2.5 mb-3">
                  <span className="w-8 h-8 rounded-lg bg-[#0F766E] text-white flex items-center justify-center">
                    <Scissors className="w-4 h-4" />
                  </span>
                  <span className="font-display font-bold text-lg text-[#1E293B]">
                    {SALON_PROFILE.name}
                  </span>
                </div>
                <p className="text-sm text-slate-600 max-w-md leading-relaxed">
                  {SALON_PROFILE.name} in Mhow — complete unisex hair styling, Majirel &amp; INOA
                  colour, Korean &amp; O3+ facials, nail extensions, bridal &amp; groom packages,
                  mehndi, and tattoo artistry.
                </p>
                <div className="mt-5 flex flex-wrap gap-3">
                  <a
                    href={`tel:+${SALON_PROFILE.phoneRaw}`}
                    className="inline-flex items-center gap-2 text-xs font-semibold text-[#1E293B] bg-[#FAF9F6] border border-slate-200 rounded-lg px-3.5 py-2 hover:border-[#C59D5F]"
                  >
                    <Phone className="w-3.5 h-3.5 text-[#0F766E]" />
                    {SALON_PROFILE.phoneDisplay}
                  </a>
                  <a
                    href={`tel:+918817699560`}
                    className="inline-flex items-center gap-2 text-xs font-semibold text-[#1E293B] bg-[#FAF9F6] border border-slate-200 rounded-lg px-3.5 py-2 hover:border-[#C59D5F]"
                  >
                    <Phone className="w-3.5 h-3.5 text-[#0F766E]" />
                    {SALON_PROFILE.secondaryPhoneDisplay}
                  </a>
                  <span className="inline-flex items-center gap-2 text-xs font-medium text-slate-600 bg-[#FAF9F6] border border-slate-200 rounded-lg px-3.5 py-2">
                    <MapPin className="w-3.5 h-3.5 text-[#C59D5F]" />
                    {SALON_PROFILE.city}
                  </span>
                </div>
              </div>

              <div>
                <h3 className="text-sm font-bold text-[#1E293B] mb-3">Explore</h3>
                <ul className="space-y-2.5 text-sm text-slate-600">
                  <li>
                    <Link to="/services" className="hover:text-[#0F766E]">
                      Services &amp; Pricing
                    </Link>
                  </li>
                  <li>
                    <Link to="/team" className="hover:text-[#0F766E]">
                      Stylists &amp; Specialists
                    </Link>
                  </li>
                  <li>
                    <Link to="/gallery" className="hover:text-[#0F766E]">
                      Lookbook Gallery
                    </Link>
                  </li>
                  <li>
                    <Link to="/offers" className="hover:text-[#0F766E]">
                      Seasonal Combos &amp; Offers
                    </Link>
                  </li>
                  <li>
                    <Link to="/contact" className="hover:text-[#0F766E]">
                      Location &amp; Hours
                    </Link>
                  </li>
                </ul>
              </div>

              <div>
                <h3 className="text-sm font-bold text-[#1E293B] mb-3">Studio Policies</h3>
                <ul className="space-y-2.5 text-sm text-slate-600">
                  <li>
                    <Link to="/privacy-policy" className="hover:text-[#0F766E]">
                      Privacy Policy
                    </Link>
                  </li>
                  <li>
                    <Link to="/terms" className="hover:text-[#0F766E]">
                      Terms of Service
                    </Link>
                  </li>
                  <li>
                    <Link to="/cancellation-policy" className="hover:text-[#0F766E]">
                      Cancellation &amp; No-Show Policy
                    </Link>
                  </li>
                  <li>
                    <Link to="/admin" className="hover:text-[#0F766E] inline-flex items-center gap-1">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      Staff &amp; Admin Portal
                    </Link>
                  </li>
                </ul>
              </div>
            </div>

            <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-slate-500">
              <p>
                © {new Date().getFullYear()} {SALON_PROFILE.name}. All rights reserved. Prices
                inclusive of GST.
              </p>
              <p>{SALON_PROFILE.hoursDisplay}</p>
            </div>
          </div>
        </footer>
      )}

      {/* Floating WhatsApp Quick-Chat Button */}
      {!isAdminRoute && (
        <a
          href={whatsappQuickUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat on WhatsApp"
          className="fixed right-4 bottom-20 md:bottom-6 z-40 inline-flex items-center gap-2 rounded-full bg-[#0F766E] hover:bg-[#0D655E] text-white px-4 py-3 shadow-lg shadow-[#0F766E]/25 transition-transform hover:-translate-y-0.5"
        >
          <MessageCircle className="w-5 h-5" />
          <span className="hidden sm:inline text-sm font-semibold">WhatsApp Concierge</span>
        </a>
      )}

      {/* Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Mobile Bottom Navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 px-2 py-1.5 grid grid-cols-5 gap-1"
      >
        <NavLink
          to="/"
          end
          className={({ isActive }) =>
            `flex flex-col items-center justify-center py-1.5 rounded-lg text-[11px] font-medium ${
              isActive ? 'text-[#0F766E] bg-[#0F766E]/10' : 'text-slate-600'
            }`
          }
        >
          <Home className="w-4 h-4 mb-0.5" />
          Home
        </NavLink>

        <NavLink
          to="/services"
          className={({ isActive }) =>
            `flex flex-col items-center justify-center py-1.5 rounded-lg text-[11px] font-medium ${
              isActive ? 'text-[#0F766E] bg-[#0F766E]/10' : 'text-slate-600'
            }`
          }
        >
          <Sparkles className="w-4 h-4 mb-0.5" />
          Services
        </NavLink>

        <NavLink
          to="/book"
          className={({ isActive }) =>
            `flex flex-col items-center justify-center py-1.5 rounded-lg text-[11px] font-semibold ${
              isActive ? 'text-white bg-[#0F766E]' : 'text-[#0F766E] bg-[#0F766E]/10'
            }`
          }
        >
          <CalendarCheck className="w-4 h-4 mb-0.5" />
          Book
        </NavLink>

        <NavLink
          to="/team"
          className={({ isActive }) =>
            `flex flex-col items-center justify-center py-1.5 rounded-lg text-[11px] font-medium ${
              isActive ? 'text-[#0F766E] bg-[#0F766E]/10' : 'text-slate-600'
            }`
          }
        >
          <Users className="w-4 h-4 mb-0.5" />
          Team
        </NavLink>

        <NavLink
          to="/gallery"
          className={({ isActive }) =>
            `flex flex-col items-center justify-center py-1.5 rounded-lg text-[11px] font-medium ${
              isActive ? 'text-[#0F766E] bg-[#0F766E]/10' : 'text-slate-600'
            }`
          }
        >
          <Images className="w-4 h-4 mb-0.5" />
          Lookbook
        </NavLink>
      </nav>
    </div>
  )
}
