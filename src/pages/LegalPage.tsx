import { Link } from 'react-router-dom'
import { SALON_PROFILE } from '../data/seed'

interface LegalPageProps {
  type: 'privacy' | 'terms' | 'cancellation'
}

export function LegalPage({ type }: LegalPageProps) {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16">
      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-10">
        {type === 'privacy' && (
          <>
            <h1 className="text-3xl font-extrabold text-[#1E293B]">Privacy Policy</h1>
            <p className="text-xs text-slate-500 mt-2">
              Effective Date: January 1, 2026 · {SALON_PROFILE.name} ({SALON_PROFILE.city})
            </p>
            <div className="mt-6 space-y-5 text-sm text-slate-700 leading-relaxed">
              <section>
                <h2 className="text-base font-bold text-[#1E293B] mb-1.5">
                  1. Information We Collect
                </h2>
                <p>
                  When you book an appointment online or at our front desk, we collect your name,
                  10-digit Indian mobile number, service preferences, and optional consultation
                  notes (such as hair color history or skin sensitivities).
                </p>
              </section>
              <section>
                <h2 className="text-base font-bold text-[#1E293B] mb-1.5">
                  2. How We Use Your Data
                </h2>
                <p>
                  Your details are used strictly to confirm appointments, assign your chosen
                  stylist, send WhatsApp or SMS schedule reminders, and tailor safe botanical/hair
                  formulations during your visit. We never sell or rent client contact data to
                  third-party marketers.
                </p>
              </section>
              <section>
                <h2 className="text-base font-bold text-[#1E293B] mb-1.5">
                  3. Payments &amp; Security
                </h2>
                <p>
                  Online UPI and Card transactions are processed over PCI-DSS compliant Razorpay
                  gateways. {SALON_PROFILE.name} does not store raw card numbers or UPI PINs on its
                  servers. Data is securely persisted in Supabase PostgreSQL with Row Level Security.
                </p>
              </section>
              <section>
                <h2 className="text-base font-bold text-[#1E293B] mb-1.5">
                  4. Data Deletion Requests
                </h2>
                <p>
                  To update or remove your client profile, email{' '}
                  <a
                    href={`mailto:${SALON_PROFILE.email}`}
                    className="text-[#0F766E] font-semibold underline"
                  >
                    {SALON_PROFILE.email}
                  </a>{' '}
                  or call {SALON_PROFILE.phoneDisplay}.
                </p>
              </section>
            </div>
          </>
        )}

        {type === 'terms' && (
          <>
            <h1 className="text-3xl font-extrabold text-[#1E293B]">Terms of Service</h1>
            <p className="text-xs text-slate-500 mt-2">
              Effective Date: January 1, 2026 · {SALON_PROFILE.name}
            </p>
            <div className="mt-6 space-y-5 text-sm text-slate-700 leading-relaxed">
              <section>
                <h2 className="text-base font-bold text-[#1E293B] mb-1.5">
                  1. Consultations &amp; Pricing (INR)
                </h2>
                <p>
                  All listed menu prices are in Indian Rupees (₹) and inclusive of applicable GST.
                  For specialized chemical or color transformations (such as French Balayage or
                  Nanoplastia), final pricing is confirmed during the pre-service consultation if
                  extra product volume is required for ultra-long or dense hair.
                </p>
              </section>
              <section>
                <h2 className="text-base font-bold text-[#1E293B] mb-1.5">
                  2. Health &amp; Allergy Disclosure
                </h2>
                <p>
                  Guests are requested to disclose prior chemical treatments, henna/metallic dyes,
                  dermal prescriptions, or allergies prior to facials or color services. Patch tests
                  are available complimentary 48 hours ahead.
                </p>
              </section>
              <section>
                <h2 className="text-base font-bold text-[#1E293B] mb-1.5">
                  3. Service Satisfaction Guarantee
                </h2>
                <p>
                  If you wish to adjust a cut or gloss tone within 7 days of your appointment, we
                  gladly offer a complimentary refinement session with your stylist.
                </p>
              </section>
            </div>
          </>
        )}

        {type === 'cancellation' && (
          <>
            <h1 className="text-3xl font-extrabold text-[#1E293B]">
              Cancellation, Rescheduling &amp; No-Show Policy
            </h1>
            <p className="text-xs text-slate-500 mt-2">
              Effective Date: January 1, 2026 · {SALON_PROFILE.name}
            </p>
            <div className="mt-6 space-y-5 text-sm text-slate-700 leading-relaxed">
              <section>
                <h2 className="text-base font-bold text-[#1E293B] mb-1.5">
                  1. Free Rescheduling &amp; Cancellations
                </h2>
                <p>
                  Appointments may be rescheduled or cancelled free of charge up to{' '}
                  <strong>4 hours before</strong> your scheduled start time by calling{' '}
                  {SALON_PROFILE.phoneDisplay} or messaging our WhatsApp Concierge.
                </p>
              </section>
              <section>
                <h2 className="text-base font-bold text-[#1E293B] mb-1.5">
                  2. Late Arrivals (Grace Period)
                </h2>
                <p>
                  We honor a <strong>15-minute grace period</strong>. Beyond 15 minutes, your
                  treatment may be shortened to avoid delaying the next guest, or rescheduled to the
                  next open slot.
                </p>
              </section>
              <section>
                <h2 className="text-base font-bold text-[#1E293B] mb-1.5">
                  3. No-Shows &amp; Bridal Bookings
                </h2>
                <p>
                  Repeated no-shows without prior notice may require a ₹500 advance booking deposit
                  via UPI for future slots. Bridal &amp; Sangeet package bookings require 48-hour
                  advance notice for date changes.
                </p>
              </section>
            </div>
          </>
        )}

        <div className="mt-8 pt-6 border-t border-slate-100 flex flex-wrap items-center justify-between gap-4 text-sm">
          <div className="flex flex-wrap gap-4 text-slate-600">
            <Link to="/privacy-policy" className="hover:text-[#0F766E]">
              Privacy Policy
            </Link>
            <Link to="/terms" className="hover:text-[#0F766E]">
              Terms of Service
            </Link>
            <Link to="/cancellation-policy" className="hover:text-[#0F766E]">
              Cancellation Policy
            </Link>
          </div>
          <Link to="/book" className="font-semibold text-[#0F766E] hover:underline">
            Book an Appointment →
          </Link>
        </div>
      </div>
    </div>
  )
}
