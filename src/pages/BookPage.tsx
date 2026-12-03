import React, { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Calendar,
  CalendarPlus,
  Check,
  CheckCircle2,
  Clock,
  CreditCard,
  MessageCircle,
  Sparkles,
  User,
  Wallet,
} from 'lucide-react'
import { StaffAvatar } from '../components/StaffAvatar'
import { useSalon } from '../context/SalonContext'
import { REBORN_CATEGORIES } from '../data/rebornServices'
import { SALON_PROFILE } from '../data/seed'
import {
  buildGoogleCalendarUrl,
  buildWhatsAppUrl,
  formatDateReadable,
  formatDuration,
  formatINR,
  formatServicePrice,
  formatTime12h,
  getTodayISO,
} from '../lib/formatters'
import { generateTimeSlots } from '../lib/slots'
import type { Booking, PaymentMode, ServiceCategory } from '../types'

function getNextDays(count: number): Array<{ iso: string; dayLabel: string; dateLabel: string }> {
  const days: Array<{ iso: string; dayLabel: string; dateLabel: string }> = []
  const now = new Date()
  for (let i = 0; i < count; i++) {
    const dt = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i)
    const y = dt.getFullYear()
    const m = String(dt.getMonth() + 1).padStart(2, '0')
    const d = String(dt.getDate()).padStart(2, '0')
    days.push({
      iso: `${y}-${m}-${d}`,
      dayLabel: i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : dt.toLocaleDateString('en-US', { weekday: 'short' }),
      dateLabel: dt.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }),
    })
  }
  return days
}

export function BookPage() {
  const {
    services,
    staff,
    bookings,
    offers,
    slotBlocks,
    bookingDraft,
    toggleDraftService,
    setDraftStaff,
    clearBookingDraft,
    createBooking,
  } = useSalon()

  const activeServices = useMemo(() => services.filter((s) => s.is_active), [services])
  const activeStaff = useMemo(() => staff.filter((s) => s.is_active), [staff])

  const upcomingDays = useMemo(() => getNextDays(14), [])
  const [serviceCatFilter, setServiceCatFilter] = useState<'All' | ServiceCategory>('All')
  const [serviceSearch, setServiceSearch] = useState('')
  const [selectedDate, setSelectedDate] = useState<string>(getTodayISO())
  const [selectedSlotTime, setSelectedSlotTime] = useState<string>('')
  const [customerName, setCustomerName] = useState('')
  const [customerPhone, setCustomerPhone] = useState('')
  const [notes, setNotes] = useState('')
  const [paymentMode, setPaymentMode] = useState<PaymentMode>('Pay at Salon')
  const [formError, setFormError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [confirmedBooking, setConfirmedBooking] = useState<Booking | null>(null)

  const filteredCatalogServices = useMemo(() => {
    const q = serviceSearch.trim().toLowerCase()
    return activeServices.filter((s) => {
      const catOk = serviceCatFilter === 'All' || s.category === serviceCatFilter
      const qOk =
        !q ||
        s.name.toLowerCase().includes(q) ||
        s.category.toLowerCase().includes(q) ||
        (s.subcategory || '').toLowerCase().includes(q)
      return catOk && qOk
    })
  }, [activeServices, serviceCatFilter, serviceSearch])

  const selectedServices = useMemo(
    () => activeServices.filter((s) => bookingDraft.serviceIds.includes(s.id)),
    [activeServices, bookingDraft.serviceIds]
  )

  const claimedOffer = useMemo(
    () => offers.find((o) => o.id === bookingDraft.claimedOfferId && o.is_active) ?? null,
    [offers, bookingDraft.claimedOfferId]
  )

  const totalDuration = useMemo(() => {
    const sum = selectedServices.reduce((acc, s) => acc + s.duration_mins, 0)
    return sum > 0 ? sum : 45
  }, [selectedServices])

  const totalPrice = useMemo(() => {
    if (claimedOffer) return claimedOffer.discount_price
    return selectedServices.reduce((acc, s) => acc + s.price_inr, 0)
  }, [selectedServices, claimedOffer])

  const slots = useMemo(
    () =>
      generateTimeSlots({
        date: selectedDate,
        durationMins: totalDuration,
        selectedStaffId: bookingDraft.staffId,
        staffList: activeStaff,
        bookings,
        slotBlocks,
      }),
    [selectedDate, totalDuration, bookingDraft.staffId, activeStaff, bookings, slotBlocks]
  )

  const activeSlotObj = useMemo(
    () => slots.find((sl) => sl.startTime === selectedSlotTime && sl.available) ?? null,
    [slots, selectedSlotTime]
  )

  const handleSubmitBooking = async (e: React.FormEvent) => {
    e.preventDefault()
    setFormError('')

    if (selectedServices.length === 0) {
      setFormError('Please select at least one service in Step 1.')
      return
    }
    if (!activeSlotObj) {
      setFormError('Please pick an available date and time slot in Step 3.')
      return
    }
    if (customerName.trim().length < 2) {
      setFormError('Please enter your full name.')
      return
    }
    const cleanPhone = customerPhone.replace(/\D/g, '')
    if (!/^[6-9]\d{9}$/.test(cleanPhone)) {
      setFormError('Please enter a valid 10-digit Indian mobile number (starting with 6–9).')
      return
    }

    setIsSubmitting(true)
    try {
      const assignedStaffId =
        bookingDraft.staffId === 'any'
          ? activeSlotObj.assignedStaffId || activeStaff[0]?.id || null
          : bookingDraft.staffId

      const created = await createBooking({
        customer_name: customerName.trim(),
        customer_phone: cleanPhone,
        notes: claimedOffer
          ? `[Offer: ${claimedOffer.title}] ${notes.trim()}`.trim()
          : notes.trim(),
        staff_id: assignedStaffId,
        service_ids: selectedServices.map((s) => s.id),
        total_price: totalPrice,
        total_duration: totalDuration,
        booking_date: selectedDate,
        start_time: activeSlotObj.startTime,
        end_time: activeSlotObj.endTime,
        payment_mode: paymentMode,
        is_walk_in: false,
      })

      setConfirmedBooking(created)
      clearBookingDraft()
    } catch {
      setFormError('Could not complete your booking right now. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  // Confirmation Screen
  if (confirmedBooking) {
    const assignedStaff = staff.find((s) => s.id === confirmedBooking.staff_id)
    const bookedServices = services.filter((s) => confirmedBooking.service_ids.includes(s.id))
    const serviceNames = bookedServices.map((s) => s.name).join(', ')

    const calUrl = buildGoogleCalendarUrl({
      title: `${SALON_PROFILE.name}: ${serviceNames || 'Salon Appointment'}`,
      date: confirmedBooking.booking_date,
      startTime: confirmedBooking.start_time,
      endTime: confirmedBooking.end_time,
      location: SALON_PROFILE.address,
      details: `Booking ID: ${confirmedBooking.booking_code}\nStylist: ${
        assignedStaff?.name ?? 'Studio Specialist'
      }\nTotal: ${formatINR(confirmedBooking.total_price)} (${confirmedBooking.payment_mode})`,
    })

    const waMsg = `Hi ${SALON_PROFILE.name}! My appointment is confirmed:\n• Booking ID: ${
      confirmedBooking.booking_code
    }\n• Name: ${confirmedBooking.customer_name}\n• Services: ${serviceNames}\n• Stylist: ${
      assignedStaff?.name ?? 'Any Available'
    }\n• Date & Time: ${formatDateReadable(confirmedBooking.booking_date)} at ${formatTime12h(
      confirmedBooking.start_time
    )}\n• Total: ${formatINR(confirmedBooking.total_price)} (${confirmedBooking.payment_mode})`

    const waUrl = buildWhatsAppUrl(SALON_PROFILE.phoneRaw, waMsg)

    return (
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-12 md:py-16 animate-fade-up">
        <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-10 shadow-sm">
          <div className="w-14 h-14 rounded-2xl bg-[#0F766E]/10 text-[#0F766E] flex items-center justify-center mb-5">
            <CheckCircle2 className="w-8 h-8" />
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1E293B]">
            Appointment Confirmed
          </h1>
          <p className="text-slate-600 mt-1.5">
            We look forward to welcoming you at {SALON_PROFILE.name}, {SALON_PROFILE.city}.
          </p>

          <div className="mt-6 bg-[#FAF9F6] border border-slate-200 rounded-xl p-5 space-y-3 text-sm">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200/80">
              <span className="text-slate-500">Booking ID</span>
              <span className="font-bold text-[#0F766E] tracking-wide tabular-nums">
                {confirmedBooking.booking_code}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Guest</span>
              <span className="font-semibold text-[#1E293B]">
                {confirmedBooking.customer_name} (+91 {confirmedBooking.customer_phone})
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Date &amp; Time</span>
              <span className="font-semibold text-[#1E293B] tabular-nums">
                {formatDateReadable(confirmedBooking.booking_date)} ·{' '}
                {formatTime12h(confirmedBooking.start_time)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Stylist</span>
              <span className="font-semibold text-[#1E293B]">
                {assignedStaff?.name ?? 'Studio Specialist'}
              </span>
            </div>
            <div className="flex items-start justify-between gap-4">
              <span className="text-slate-500 shrink-0">Services</span>
              <span className="font-medium text-[#1E293B] text-right">{serviceNames}</span>
            </div>
            <div className="flex items-center justify-between pt-3 border-t border-slate-200/80">
              <span className="text-slate-500">
                Total ({formatDuration(confirmedBooking.total_duration)})
              </span>
              <span className="text-lg font-extrabold text-[#1E293B] tabular-nums">
                {formatINR(confirmedBooking.total_price)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Payment Mode</span>
              <span className="text-xs font-semibold px-2.5 py-1 rounded-md bg-white border border-slate-200 text-[#1E293B]">
                {confirmedBooking.payment_mode}
              </span>
            </div>
          </div>

          <div className="mt-7 grid grid-cols-1 sm:grid-cols-2 gap-3">
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#0F766E] hover:bg-[#0D655E] text-white text-sm font-semibold transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              Send to WhatsApp
            </a>
            <a
              href={calUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#FAF9F6] hover:bg-white border border-slate-200 hover:border-[#C59D5F] text-[#1E293B] text-sm font-semibold transition-colors"
            >
              <CalendarPlus className="w-4 h-4 text-[#C59D5F]" />
              Add to Google Calendar
            </a>
          </div>

          <div className="mt-6 text-center">
            <Link
              to="/"
              className="text-sm font-semibold text-slate-600 hover:text-[#0F766E]"
            >
              Return to Home
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-14">
      <div className="mb-8">
        <h1 className="text-3xl md:text-4xl font-extrabold text-[#1E293B]">
          Book Your Appointment
        </h1>
        <p className="mt-2 text-slate-600">
          Real-time slot availability synced directly with our stylists’ calendars.
        </p>
      </div>

      <form onSubmit={handleSubmitBooking} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Main Steps */}
        <div className="lg:col-span-8 space-y-8">
          {/* STEP 1: Select Services */}
          <section className="bg-white border border-slate-200/90 rounded-2xl p-6">
            <div className="flex items-center justify-between gap-4 mb-5">
              <div>
                <h2 className="text-xl font-bold text-[#1E293B]">1. Select Services</h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Multi-service selection automatically updates total duration &amp; available slots
                </p>
              </div>
              {claimedOffer && (
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full bg-[#C59D5F]/15 text-[#8A672F]">
                  <Sparkles className="w-3.5 h-3.5" />
                  Offer: {claimedOffer.title}
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 max-w-full">
                {(['All', ...REBORN_CATEGORIES] as Array<'All' | ServiceCategory>).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setServiceCatFilter(cat)}
                    className={`shrink-0 px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                      serviceCatFilter === cat
                        ? 'bg-[#0F766E] text-white'
                        : 'bg-[#FAF9F6] border border-slate-200 text-slate-600 hover:text-[#1E293B]'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
              <input
                type="text"
                value={serviceSearch}
                onChange={(e) => setServiceSearch(e.target.value)}
                placeholder="Search service..."
                className="w-full sm:w-56 px-3 py-1.5 rounded-lg bg-[#FAF9F6] border border-slate-200 text-xs text-[#1E293B] focus:border-[#0F766E] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-80 overflow-y-auto pr-1">
              {filteredCatalogServices.map((srv) => {
                const checked = bookingDraft.serviceIds.includes(srv.id)
                return (
                  <button
                    key={srv.id}
                    type="button"
                    onClick={() => {
                      toggleDraftService(srv.id)
                      setSelectedSlotTime('')
                    }}
                    className={`text-left p-3.5 rounded-xl border transition-all cursor-pointer flex items-start justify-between gap-3 ${
                      checked
                        ? 'bg-[#0F766E]/5 border-[#0F766E]'
                        : 'bg-[#FAF9F6] border-slate-200/80 hover:border-[#C59D5F]'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#1E293B] leading-snug">
                        {srv.name}
                      </p>
                      <p className="text-xs text-slate-500 mt-1 tabular-nums">
                        {formatDuration(srv.duration_mins)} · {formatServicePrice(srv)}
                      </p>
                    </div>
                    <span
                      className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 mt-0.5 ${
                        checked
                          ? 'bg-[#0F766E] text-white'
                          : 'bg-white border border-slate-300'
                      }`}
                    >
                      {checked && <Check className="w-3.5 h-3.5" />}
                    </span>
                  </button>
                )
              })}
            </div>
          </section>

          {/* STEP 2: Preferred Stylist */}
          <section className="bg-white border border-slate-200/90 rounded-2xl p-6">
            <h2 className="text-xl font-bold text-[#1E293B] mb-1">
              2. Choose Preferred Stylist
            </h2>
            <p className="text-xs text-slate-500 mb-5">
              Select a specialist or choose “Any Available Stylist” for the widest slot selection.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              <button
                type="button"
                onClick={() => {
                  setDraftStaff('any')
                  setSelectedSlotTime('')
                }}
                className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer flex items-center gap-3 ${
                  bookingDraft.staffId === 'any'
                    ? 'bg-[#0F766E]/5 border-[#0F766E]'
                    : 'bg-[#FAF9F6] border-slate-200/80 hover:border-[#C59D5F]'
                }`}
              >
                <div className="w-11 h-11 rounded-xl bg-[#0F766E]/10 text-[#0F766E] flex items-center justify-center shrink-0">
                  <User className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-sm font-bold text-[#1E293B]">Any Available</p>
                  <p className="text-xs text-slate-500">Fastest confirmation</p>
                </div>
              </button>

              {activeStaff.map((member) => {
                const selected = bookingDraft.staffId === member.id
                return (
                  <button
                    key={member.id}
                    type="button"
                    onClick={() => {
                      setDraftStaff(member.id)
                      setSelectedSlotTime('')
                    }}
                    className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer flex items-center gap-3 ${
                      selected
                        ? 'bg-[#0F766E]/5 border-[#0F766E]'
                        : 'bg-[#FAF9F6] border-slate-200/80 hover:border-[#C59D5F]'
                    }`}
                  >
                    <StaffAvatar
                      name={member.name}
                      src={member.avatar_url}
                      className="w-11 h-11 rounded-xl shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[#1E293B] truncate">{member.name}</p>
                      <p className="text-xs text-slate-500 truncate">{member.role}</p>
                    </div>
                  </button>
                )
              })}
            </div>
          </section>

          {/* STEP 3: Date & Real-Time Time Slot */}
          <section className="bg-white border border-slate-200/90 rounded-2xl p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
              <div>
                <h2 className="text-xl font-bold text-[#1E293B]">
                  3. Select Date &amp; Time Slot
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Past times, stylist off-days, blocked hours &amp; overlapping bookings are disabled
                  automatically.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-[#C59D5F]" />
                <input
                  type="date"
                  min={getTodayISO()}
                  value={selectedDate}
                  onChange={(e) => {
                    setSelectedDate(e.target.value)
                    setSelectedSlotTime('')
                  }}
                  className="px-3 py-1.5 rounded-lg bg-[#FAF9F6] border border-slate-200 text-xs font-semibold text-[#1E293B] tabular-nums"
                />
              </div>
            </div>

            {/* Quick Date Pills */}
            <div className="flex items-center gap-2 overflow-x-auto pb-3 mb-5">
              {upcomingDays.map((d) => {
                const active = selectedDate === d.iso
                return (
                  <button
                    key={d.iso}
                    type="button"
                    onClick={() => {
                      setSelectedDate(d.iso)
                      setSelectedSlotTime('')
                    }}
                    className={`shrink-0 px-3.5 py-2 rounded-xl border text-center transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#0F766E] border-[#0F766E] text-white'
                        : 'bg-[#FAF9F6] border-slate-200 text-[#1E293B] hover:border-[#C59D5F]'
                    }`}
                  >
                    <p className="text-[11px] font-medium opacity-85">{d.dayLabel}</p>
                    <p className="text-xs font-bold tabular-nums">{d.dateLabel}</p>
                  </button>
                )
              })}
            </div>

            {/* Slot Grid */}
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2.5">
              {slots.map((slot) => {
                const isPicked = selectedSlotTime === slot.startTime && slot.available
                return (
                  <button
                    key={slot.startTime}
                    type="button"
                    disabled={!slot.available}
                    title={slot.reason || `Available (${formatTime12h(slot.startTime)} – ${formatTime12h(slot.endTime)})`}
                    onClick={() => setSelectedSlotTime(slot.startTime)}
                    className={`py-2.5 px-2 rounded-xl text-xs font-semibold tabular-nums transition-all border ${
                      !slot.available
                        ? 'bg-slate-100 border-slate-200 text-slate-400 line-through cursor-not-allowed'
                        : isPicked
                        ? 'bg-[#0F766E] border-[#0F766E] text-white shadow-sm cursor-pointer'
                        : 'bg-[#FAF9F6] border-slate-200 text-[#1E293B] hover:border-[#C59D5F] cursor-pointer'
                    }`}
                  >
                    {formatTime12h(slot.startTime)}
                  </button>
                )
              })}
            </div>

            {slots.every((s) => !s.available) && (
              <p className="mt-4 text-xs font-medium text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3.5 py-2.5">
                No slots are available on this date for the selected stylist/duration. Try selecting
                “Any Available” or picking another date.
              </p>
            )}
          </section>

          {/* STEP 4: Guest Details & Payment Mode */}
          <section className="bg-white border border-slate-200/90 rounded-2xl p-6">
            <h2 className="text-xl font-bold text-[#1E293B] mb-5">
              4. Guest Details &amp; Payment
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="e.g., Ananya Sharma"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF9F6] border border-slate-200 text-sm text-[#1E293B] focus:border-[#0F766E] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  10-Digit Indian Mobile Number *
                </label>
                <div className="flex">
                  <span className="inline-flex items-center px-3 rounded-l-xl bg-slate-100 border border-r-0 border-slate-200 text-xs font-semibold text-slate-600">
                    +91
                  </span>
                  <input
                    type="tel"
                    required
                    maxLength={10}
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value.replace(/\D/g, ''))}
                    placeholder="9820411290"
                    className="w-full px-3.5 py-2.5 rounded-r-xl bg-[#FAF9F6] border border-slate-200 text-sm text-[#1E293B] tabular-nums focus:border-[#0F766E] focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <div className="mb-5">
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Styling Notes or Preferences (Optional)
              </label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Any skin sensitivities, hair references, or timing notes..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF9F6] border border-slate-200 text-sm text-[#1E293B] focus:border-[#0F766E] focus:outline-none"
              />
            </div>

            <div>
              <p className="text-xs font-semibold text-slate-700 mb-2">Payment Preference</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setPaymentMode('Pay at Salon')}
                  className={`p-3.5 rounded-xl border text-left flex items-center gap-3 cursor-pointer transition-colors ${
                    paymentMode === 'Pay at Salon'
                      ? 'bg-[#0F766E]/5 border-[#0F766E]'
                      : 'bg-[#FAF9F6] border-slate-200 hover:border-[#C59D5F]'
                  }`}
                >
                  <Wallet className="w-5 h-5 text-[#0F766E] shrink-0" />
                  <div>
                    <p className="text-sm font-bold text-[#1E293B]">Pay at Salon</p>
                    <p className="text-xs text-slate-500">UPI, Card or Cash post service</p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMode('Online UPI/Card via Razorpay')}
                  className={`p-3.5 rounded-xl border text-left flex items-center gap-3 cursor-pointer transition-colors ${
                    paymentMode === 'Online UPI/Card via Razorpay'
                      ? 'bg-[#0F766E]/5 border-[#0F766E]'
                      : 'bg-[#FAF9F6] border-slate-200 hover:border-[#C59D5F]'
                  }`}
                >
                  <CreditCard className="w-5 h-5 text-[#C59D5F] shrink-0" />
                  <div>
                    <p className="text-sm font-bold text-[#1E293B]">
                      Online UPI / Card (Razorpay)
                    </p>
                    <p className="text-xs text-slate-500">Instant priority check-in</p>
                  </div>
                </button>
              </div>
            </div>
          </section>
        </div>

        {/* Right Sticky Booking Summary */}
        <aside className="lg:col-span-4">
          <div className="sticky top-24 bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
            <h2 className="text-lg font-bold text-[#1E293B] pb-4 border-b border-slate-100">
              Appointment Summary
            </h2>

            <div className="py-4 space-y-3 border-b border-slate-100">
              {selectedServices.length === 0 ? (
                <p className="text-sm text-slate-500">No services selected yet.</p>
              ) : (
                selectedServices.map((srv) => (
                  <div key={srv.id} className="flex items-start justify-between gap-3 text-sm">
                    <div>
                      <p className="font-medium text-[#1E293B]">{srv.name}</p>
                      <p className="text-xs text-slate-500 tabular-nums">
                        {formatDuration(srv.duration_mins)}
                      </p>
                    </div>
                    <span className="font-semibold text-[#1E293B] tabular-nums shrink-0">
                      {formatServicePrice(srv)}
                    </span>
                  </div>
                ))
              )}

              {claimedOffer && (
                <div className="text-xs font-semibold text-[#0F766E] bg-[#0F766E]/10 rounded-lg px-3 py-2 flex items-center justify-between">
                  <span>Combo Savings Applied</span>
                  <span className="tabular-nums">
                    -{formatINR(Math.max(0, claimedOffer.original_price - claimedOffer.discount_price))}
                  </span>
                </div>
              )}
            </div>

            <div className="py-4 space-y-2.5 text-sm border-b border-slate-100">
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Stylist</span>
                <span className="font-semibold text-[#1E293B]">
                  {bookingDraft.staffId === 'any'
                    ? 'Any Available Stylist'
                    : activeStaff.find((s) => s.id === bookingDraft.staffId)?.name ?? 'Selected'}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Date</span>
                <span className="font-semibold text-[#1E293B] tabular-nums">
                  {formatDateReadable(selectedDate)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Time Slot</span>
                <span className="font-semibold text-[#0F766E] tabular-nums">
                  {activeSlotObj
                    ? `${formatTime12h(activeSlotObj.startTime)} – ${formatTime12h(
                        activeSlotObj.endTime
                      )}`
                    : 'Select a slot'}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Total Duration</span>
                <span className="inline-flex items-center gap-1 font-semibold text-[#1E293B] tabular-nums">
                  <Clock className="w-3.5 h-3.5 text-[#C59D5F]" />
                  {formatDuration(totalDuration)}
                </span>
              </div>
            </div>

            <div className="py-4 flex items-center justify-between">
              <span className="text-sm font-semibold text-slate-600">Total Payable</span>
              <span className="text-2xl font-extrabold text-[#1E293B] tabular-nums">
                {formatINR(totalPrice)}
              </span>
            </div>

            {formError && (
              <p className="mb-4 text-xs font-medium text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3.5 py-2.5">
                {formError}
              </p>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3.5 px-5 rounded-xl bg-[#0F766E] hover:bg-[#0D655E] disabled:opacity-60 text-white font-semibold text-sm shadow-sm transition-colors cursor-pointer"
            >
              {isSubmitting
                ? 'Confirming Appointment...'
                : paymentMode === 'Online UPI/Card via Razorpay'
                ? `Pay ${formatINR(totalPrice)} & Confirm`
                : 'Confirm Appointment'}
            </button>

            <p className="mt-3 text-[11px] text-slate-500 text-center">
              Free rescheduling up to 4 hours before your slot.{' '}
              <Link to="/cancellation-policy" className="underline hover:text-[#0F766E]">
                View policy
              </Link>
            </p>
          </div>
        </aside>
      </form>
    </div>
  )
}
