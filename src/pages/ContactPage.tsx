import { Clock, ExternalLink, Mail, MapPin, MessageCircle, Phone } from 'lucide-react'
import { SALON_PROFILE } from '../data/seed'
import { buildWhatsAppUrl } from '../lib/formatters'

const HOURS_SCHEDULE = [
  { day: 'Monday – Sunday', hours: '10:00 AM – 9:00 PM' },
]

export function ContactPage() {
  const whatsappUrl = buildWhatsAppUrl(
    SALON_PROFILE.phoneRaw,
    `Hi ${SALON_PROFILE.name}, I would like directions / assistance for booking an appointment.`
  )

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16">
      <div className="max-w-2xl mb-10">
        <h1 className="text-3xl md:text-4xl font-extrabold text-[#1E293B]">
          Contact &amp; Location
        </h1>
        <p className="mt-2 text-slate-600">
          Visit Reborn Unisex Salon &amp; Academy in Mhow or reach our desk directly by phone or
          WhatsApp.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Studio Details */}
        <div className="lg:col-span-5 space-y-5">
          <div className="bg-white border border-slate-200/90 rounded-2xl p-6 space-y-5">
            <div className="flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-[#FAF9F6] border border-slate-200 flex items-center justify-center shrink-0">
                <MapPin className="w-5 h-5 text-[#C59D5F]" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-[#1E293B]">Salon Address</h2>
                <p className="text-sm text-slate-600 mt-1 leading-relaxed">
                  {SALON_PROFILE.address}
                </p>
                <a
                  href={SALON_PROFILE.mapDirectionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F766E] hover:underline mt-2"
                >
                  Open in Google Maps
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>

            <div className="flex items-start gap-3.5 pt-4 border-t border-slate-100">
              <div className="w-10 h-10 rounded-xl bg-[#FAF9F6] border border-slate-200 flex items-center justify-center shrink-0">
                <Clock className="w-5 h-5 text-[#0F766E]" />
              </div>
              <div className="flex-1">
                <h2 className="text-sm font-bold text-[#1E293B] mb-2">Opening Hours</h2>
                <div className="space-y-1.5">
                  {HOURS_SCHEDULE.map((row) => (
                    <div key={row.day} className="flex items-center justify-between text-sm">
                      <span className="text-slate-600">{row.day}</span>
                      <span className="font-semibold text-[#1E293B] tabular-nums">{row.hours}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex items-start gap-3.5 pt-4 border-t border-slate-100">
              <div className="w-10 h-10 rounded-xl bg-[#FAF9F6] border border-slate-200 flex items-center justify-center shrink-0">
                <Phone className="w-5 h-5 text-[#0F766E]" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-[#1E293B]">Call / Bookings Desk</h2>
                <div className="mt-1 flex flex-col gap-1 text-sm">
                  <a
                    href={`tel:+${SALON_PROFILE.phoneRaw}`}
                    className="text-[#0F766E] font-semibold hover:underline tabular-nums"
                  >
                    {SALON_PROFILE.phoneDisplay}
                  </a>
                  <a
                    href="tel:+918817699560"
                    className="text-[#0F766E] font-semibold hover:underline tabular-nums"
                  >
                    {SALON_PROFILE.secondaryPhoneDisplay}
                  </a>
                </div>
              </div>
            </div>

            <div className="flex items-start gap-3.5 pt-4 border-t border-slate-100">
              <div className="w-10 h-10 rounded-xl bg-[#FAF9F6] border border-slate-200 flex items-center justify-center shrink-0">
                <Mail className="w-5 h-5 text-[#C59D5F]" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-[#1E293B]">Concierge Email</h2>
                <a
                  href={`mailto:${SALON_PROFILE.email}`}
                  className="text-sm text-[#0F766E] font-medium hover:underline mt-0.5 block"
                >
                  {SALON_PROFILE.email}
                </a>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <a
              href={`tel:+${SALON_PROFILE.phoneRaw}`}
              className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-white border border-slate-200 hover:border-[#C59D5F] text-[#1E293B] text-sm font-semibold transition-colors"
            >
              <Phone className="w-4 h-4 text-[#0F766E]" />
              Call Studio
            </a>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-[#0F766E] hover:bg-[#0D655E] text-white text-sm font-semibold transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              WhatsApp Inquiry
            </a>
          </div>
        </div>

        {/* Interactive Google Map */}
        <div className="lg:col-span-7 bg-white border border-slate-200/90 rounded-2xl overflow-hidden shadow-sm">
          <iframe
            title={`${SALON_PROFILE.name} Location Map`}
            src={SALON_PROFILE.mapEmbedUrl}
            className="w-full h-[440px] border-0"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      </div>
    </div>
  )
}
