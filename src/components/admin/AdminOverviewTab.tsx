import React, { useMemo, useState } from 'react'
import { Calendar, Check, Clock, IndianRupee, Plus, UserPlus, X } from 'lucide-react'
import { useSalon } from '../../context/SalonContext'
import {
  formatDateReadable,
  formatDuration,
  formatINR,
  formatServicePrice,
  formatTime12h,
  getTodayISO,
} from '../../lib/formatters'
import { minutesToTime, timeToMinutes } from '../../lib/slots'
import type { BookingStatus, PaymentMode } from '../../types'

const STATUS_OPTIONS: BookingStatus[] = ['Confirmed', 'Completed', 'Cancelled', 'No-Show']

const STATUS_BADGE: Record<BookingStatus, string> = {
  Confirmed: 'bg-[#0F766E]/10 text-[#0F766E] border-[#0F766E]/20',
  Completed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Cancelled: 'bg-slate-100 text-slate-500 border-slate-200',
  'No-Show': 'bg-rose-50 text-rose-700 border-rose-200',
}

export function AdminOverviewTab() {
  const { bookings, staff, services, updateBookingStatus, createBooking } = useSalon()
  const [selectedDate, setSelectedDate] = useState(getTodayISO())
  const [walkInOpen, setWalkInOpen] = useState(false)

  // Walk-in Modal State
  const [wName, setWName] = useState('')
  const [wPhone, setWPhone] = useState('')
  const [wStaffId, setWStaffId] = useState<string>(staff.find((s) => s.is_active)?.id || '')
  const [wServiceIds, setWServiceIds] = useState<string[]>([])
  const [wStartTime, setWStartTime] = useState('12:00')
  const [wPayment, setWPayment] = useState<PaymentMode>('Pay at Salon')
  const [wNotes, setWNotes] = useState('')
  const [wError, setWError] = useState('')

  const dayBookings = useMemo(() => {
    return bookings
      .filter((b) => b.booking_date === selectedDate)
      .sort((a, b) => a.start_time.localeCompare(b.start_time))
  }, [bookings, selectedDate])

  const stats = useMemo(() => {
    const valid = dayBookings.filter((b) => b.status !== 'Cancelled' && b.status !== 'No-Show')
    return {
      totalCount: dayBookings.length,
      expectedRevenue: valid.reduce((sum, b) => sum + b.total_price, 0),
      walkIns: dayBookings.filter((b) => b.is_walk_in).length,
    }
  }, [dayBookings])

  const activeStaff = staff.filter((s) => s.is_active)
  const activeServices = services.filter((s) => s.is_active)

  const handleToggleWalkInService = (id: string) => {
    setWServiceIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))
  }

  const handleCreateWalkIn = async (e: React.FormEvent) => {
    e.preventDefault()
    setWError('')
    if (!wName.trim()) {
      setWError('Enter guest name.')
      return
    }
    const cleanPhone = wPhone.replace(/\D/g, '')
    if (!/^[6-9]\d{9}$/.test(cleanPhone)) {
      setWError('Enter a valid 10-digit Indian mobile number.')
      return
    }
    if (wServiceIds.length === 0) {
      setWError('Select at least one service.')
      return
    }

    const picked = activeServices.filter((s) => wServiceIds.includes(s.id))
    const totalDuration = picked.reduce((acc, s) => acc + s.duration_mins, 0)
    const totalPrice = picked.reduce((acc, s) => acc + s.price_inr, 0)
    const endTime = minutesToTime(timeToMinutes(wStartTime) + totalDuration)

    await createBooking({
      customer_name: wName.trim(),
      customer_phone: cleanPhone,
      notes: wNotes.trim(),
      staff_id: wStaffId || activeStaff[0]?.id || null,
      service_ids: wServiceIds,
      total_price: totalPrice,
      total_duration: totalDuration,
      booking_date: selectedDate,
      start_time: wStartTime,
      end_time: endTime,
      payment_mode: wPayment,
      is_walk_in: true,
    })

    setWName('')
    setWPhone('')
    setWServiceIds([])
    setWNotes('')
    setWalkInOpen(false)
  }

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Calendar className="w-5 h-5 text-[#C59D5F]" />
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-sm font-semibold text-[#1E293B] tabular-nums"
          />
          <span className="text-sm text-slate-600 hidden sm:inline">
            {formatDateReadable(selectedDate)}
          </span>
        </div>

        <button
          type="button"
          onClick={() => setWalkInOpen(true)}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#0F766E] hover:bg-[#0D655E] text-white text-sm font-semibold transition-colors cursor-pointer"
        >
          <UserPlus className="w-4 h-4" />
          Add Walk-In Booking
        </button>
      </div>

      {/* Daily Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-semibold text-slate-500">Total Bookings</p>
          <p className="mt-1.5 text-3xl font-extrabold text-[#1E293B] tabular-nums">
            {stats.totalCount}
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-semibold text-slate-500">Expected Revenue</p>
          <p className="mt-1.5 text-3xl font-extrabold text-[#0F766E] tabular-nums inline-flex items-center gap-1">
            {formatINR(stats.expectedRevenue)}
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-semibold text-slate-500">Walk-Ins Logged</p>
          <p className="mt-1.5 text-3xl font-extrabold text-[#C59D5F] tabular-nums">
            {stats.walkIns}
          </p>
        </div>
      </div>

      {/* Chronological Timeline */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <h2 className="text-base font-bold text-[#1E293B]">Schedule Timeline</h2>
          <span className="text-xs text-slate-500 tabular-nums">
            {dayBookings.length} appointment{dayBookings.length === 1 ? '' : 's'}
          </span>
        </div>

        {dayBookings.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500">
            No appointments scheduled for {formatDateReadable(selectedDate)}. Use “Add Walk-In
            Booking” to log one.
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {dayBookings.map((bkg) => {
              const stylist = staff.find((s) => s.id === bkg.staff_id)
              const bookedServices = services.filter((s) => bkg.service_ids.includes(s.id))
              return (
                <div
                  key={bkg.id}
                  className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-[#FAF9F6]/60 transition-colors"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                    <div className="sm:w-36 shrink-0">
                      <p className="text-sm font-bold text-[#1E293B] tabular-nums">
                        {formatTime12h(bkg.start_time)} – {formatTime12h(bkg.end_time)}
                      </p>
                      <p className="text-xs text-slate-500 tabular-nums inline-flex items-center gap-1 mt-0.5">
                        <Clock className="w-3 h-3" />
                        {formatDuration(bkg.total_duration)} · {bkg.booking_code}
                      </p>
                    </div>

                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-sm font-bold text-[#1E293B]">{bkg.customer_name}</p>
                        <span className="text-xs text-slate-500 tabular-nums">
                          +91 {bkg.customer_phone}
                        </span>
                        {bkg.is_walk_in && (
                          <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-[#C59D5F]/15 text-[#8A672F]">
                            Walk-In
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-600 mt-1">
                        {bookedServices.map((s) => s.name).join(', ') || 'Salon Service'} ·{' '}
                        <strong className="font-semibold text-[#1E293B]">
                          {stylist?.name || 'Unassigned'}
                        </strong>
                      </p>
                      {bkg.notes && (
                        <p className="text-xs text-slate-500 italic mt-0.5">Note: {bkg.notes}</p>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between lg:justify-end gap-3">
                    <div className="text-left lg:text-right mr-2">
                      <p className="text-sm font-extrabold text-[#1E293B] tabular-nums inline-flex items-center">
                        <IndianRupee className="w-3.5 h-3.5" />
                        {bkg.total_price.toLocaleString('en-IN')}
                      </p>
                      <p className="text-[11px] text-slate-500">{bkg.payment_mode}</p>
                    </div>

                    <div className="flex items-center gap-1.5 flex-wrap">
                      {STATUS_OPTIONS.map((st) => {
                        const active = bkg.status === st
                        return (
                          <button
                            key={st}
                            type="button"
                            onClick={() => updateBookingStatus(bkg.id, st)}
                            className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                              active
                                ? STATUS_BADGE[st]
                                : 'bg-white border-slate-200 text-slate-500 hover:text-[#1E293B]'
                            }`}
                          >
                            {st}
                          </button>
                        )
                      })}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Add Walk-In Booking Modal */}
      {walkInOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setWalkInOpen(false)}
        >
          <div
            className="bg-white rounded-2xl border border-slate-200 max-w-lg w-full p-6 shadow-2xl max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <h3 className="text-lg font-bold text-[#1E293B]">Add Walk-In Booking</h3>
              <button
                type="button"
                onClick={() => setWalkInOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-[#1E293B] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateWalkIn} className="mt-4 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Guest Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={wName}
                    onChange={(e) => setWName(e.target.value)}
                    placeholder="Full name"
                    className="w-full px-3 py-2 rounded-xl bg-[#FAF9F6] border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Mobile Number *
                  </label>
                  <input
                    type="tel"
                    required
                    maxLength={10}
                    value={wPhone}
                    onChange={(e) => setWPhone(e.target.value.replace(/\D/g, ''))}
                    placeholder="10-digit mobile"
                    className="w-full px-3 py-2 rounded-xl bg-[#FAF9F6] border border-slate-200 text-sm tabular-nums"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Assign Stylist
                  </label>
                  <select
                    value={wStaffId}
                    onChange={(e) => setWStaffId(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[#FAF9F6] border border-slate-200 text-sm"
                  >
                    {activeStaff.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Start Time
                  </label>
                  <input
                    type="time"
                    value={wStartTime}
                    onChange={(e) => setWStartTime(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[#FAF9F6] border border-slate-200 text-sm tabular-nums"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Select Services *
                </label>
                <div className="grid grid-cols-1 gap-1.5 max-h-44 overflow-y-auto pr-1">
                  {activeServices.map((srv) => {
                    const checked = wServiceIds.includes(srv.id)
                    return (
                      <button
                        key={srv.id}
                        type="button"
                        onClick={() => handleToggleWalkInService(srv.id)}
                        className={`px-3 py-2 rounded-lg border text-left text-xs flex items-center justify-between cursor-pointer ${
                          checked
                            ? 'bg-[#0F766E]/10 border-[#0F766E] text-[#1E293B] font-semibold'
                            : 'bg-[#FAF9F6] border-slate-200 text-slate-700'
                        }`}
                      >
                        <span>
                          {srv.name} ({formatDuration(srv.duration_mins)})
                        </span>
                        <span className="inline-flex items-center gap-2 tabular-nums">
                          {formatServicePrice(srv)}
                          {checked && <Check className="w-3.5 h-3.5 text-[#0F766E]" />}
                        </span>
                      </button>
                    )
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Payment Mode
                  </label>
                  <select
                    value={wPayment}
                    onChange={(e) => setWPayment(e.target.value as PaymentMode)}
                    className="w-full px-3 py-2 rounded-xl bg-[#FAF9F6] border border-slate-200 text-sm"
                  >
                    <option value="Pay at Salon">Pay at Salon</option>
                    <option value="Online UPI/Card via Razorpay">Online UPI/Card via Razorpay</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Notes</label>
                  <input
                    type="text"
                    value={wNotes}
                    onChange={(e) => setWNotes(e.target.value)}
                    placeholder="Optional notes"
                    className="w-full px-3 py-2 rounded-xl bg-[#FAF9F6] border border-slate-200 text-sm"
                  />
                </div>
              </div>

              {wError && (
                <p className="text-xs font-medium text-rose-700 bg-rose-50 border border-rose-200 rounded-lg px-3 py-2">
                  {wError}
                </p>
              )}

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setWalkInOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-[#0F766E] text-white text-sm font-semibold cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  Save Walk-In
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
