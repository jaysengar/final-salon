import type { Booking, SlotBlock, StaffMember } from '../types'
import { getTodayISO, getWeekdayName } from './formatters'

export function timeToMinutes(timeStr: string): number {
  const [h, m] = timeStr.slice(0, 5).split(':').map(Number)
  return h * 60 + m
}

export function minutesToTime(totalMins: number): string {
  const h = Math.floor(totalMins / 60)
  const m = totalMins % 60
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
}

export interface ComputedSlot {
  startTime: string // HH:mm
  endTime: string // HH:mm
  available: boolean
  reason?: string
  assignedStaffId?: string
}

function overlaps(startA: number, endA: number, startB: number, endB: number): boolean {
  return startA < endB && startB < endA
}

function isStaffAvailableForWindow(params: {
  staff: StaffMember
  date: string
  startMins: number
  endMins: number
  bookings: Booking[]
  slotBlocks: SlotBlock[]
}): { ok: boolean; reason?: string } {
  const { staff, date, startMins, endMins, bookings, slotBlocks } = params
  const weekday = getWeekdayName(date)

  if (!staff.is_active) {
    return { ok: false, reason: 'Unavailable' }
  }

  if (staff.off_day === weekday) {
    return { ok: false, reason: `${staff.name.split(' ')[0]}'s weekly off` }
  }

  const workStart = timeToMinutes(staff.working_start)
  const workEnd = timeToMinutes(staff.working_end)

  if (startMins < workStart || endMins > workEnd) {
    return { ok: false, reason: 'Outside working hours' }
  }

  for (const block of slotBlocks) {
    if (block.block_date !== date) continue
    if (block.staff_id !== null && block.staff_id !== staff.id) continue

    if (block.is_full_day) {
      return { ok: false, reason: block.reason || 'Day blocked' }
    }
    if (block.start_time && block.end_time) {
      const bStart = timeToMinutes(block.start_time)
      const bEnd = timeToMinutes(block.end_time)
      if (overlaps(startMins, endMins, bStart, bEnd)) {
        return { ok: false, reason: block.reason || 'Blocked slot' }
      }
    }
  }

  for (const b of bookings) {
    if (b.booking_date !== date) continue
    if (b.status === 'Cancelled' || b.status === 'No-Show') continue
    if (b.staff_id !== staff.id) continue

    const bStart = timeToMinutes(b.start_time)
    const bEnd = timeToMinutes(b.end_time)
    if (overlaps(startMins, endMins, bStart, bEnd)) {
      return { ok: false, reason: 'Already booked' }
    }
  }

  return { ok: true }
}

export function generateTimeSlots(params: {
  date: string
  durationMins: number
  selectedStaffId: string | 'any'
  staffList: StaffMember[]
  bookings: Booking[]
  slotBlocks: SlotBlock[]
}): ComputedSlot[] {
  const { date, durationMins, selectedStaffId, staffList, bookings, slotBlocks } = params
  const activeStaff = staffList.filter((s) => s.is_active)
  const slots: ComputedSlot[] = []

  const today = getTodayISO()
  const now = new Date()
  const nowBufferMins = now.getHours() * 60 + now.getMinutes() + 30

  // Standard salon grid: 10:00 to 20:30 in 30-min increments
  for (let startMins = 10 * 60; startMins <= 20 * 60 + 30; startMins += 30) {
    const endMins = startMins + Math.max(durationMins, 30)
    const startTime = minutesToTime(startMins)
    const endTime = minutesToTime(endMins)

    if (date < today || (date === today && startMins < nowBufferMins)) {
      slots.push({
        startTime,
        endTime,
        available: false,
        reason: 'Past time',
      })
      continue
    }

    // Check salon-wide full-day block first
    const salonHoliday = slotBlocks.find(
      (b) => b.block_date === date && b.staff_id === null && b.is_full_day
    )
    if (salonHoliday) {
      slots.push({
        startTime,
        endTime,
        available: false,
        reason: salonHoliday.reason || 'Salon holiday',
      })
      continue
    }

    if (selectedStaffId === 'any') {
      const freeStaff = activeStaff.find(
        (st) =>
          isStaffAvailableForWindow({
            staff: st,
            date,
            startMins,
            endMins,
            bookings,
            slotBlocks,
          }).ok
      )
      slots.push({
        startTime,
        endTime,
        available: Boolean(freeStaff),
        reason: freeStaff ? undefined : 'All stylists booked',
        assignedStaffId: freeStaff?.id,
      })
    } else {
      const target = activeStaff.find((s) => s.id === selectedStaffId)
      if (!target) {
        slots.push({ startTime, endTime, available: false, reason: 'Stylist unavailable' })
        continue
      }
      const check = isStaffAvailableForWindow({
        staff: target,
        date,
        startMins,
        endMins,
        bookings,
        slotBlocks,
      })
      slots.push({
        startTime,
        endTime,
        available: check.ok,
        reason: check.reason,
        assignedStaffId: check.ok ? target.id : undefined,
      })
    }
  }

  return slots
}
