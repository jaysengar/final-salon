import type { Service } from '../types'

export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount)
}

export function formatServicePrice(service: Pick<Service, 'price_inr' | 'price_qualifier' | 'unit_label'>): string {
  if (service.price_qualifier === 'custom_quote') {
    return 'Custom Quote'
  }
  const base = formatINR(service.price_inr)
  const suffix = service.unit_label ? ` / ${service.unit_label}` : ''
  if (service.price_qualifier === 'from') {
    return `From ${base}${suffix}`
  }
  if (service.price_qualifier === 'up_to') {
    return `Up to ${base}${suffix}`
  }
  return `${base}${suffix}`
}

export function formatDuration(minutes: number): string {
  if (minutes < 60) return `${minutes} mins`
  const hrs = Math.floor(minutes / 60)
  const rem = minutes % 60
  if (rem === 0) return `${hrs} hr${hrs > 1 ? 's' : ''}`
  return `${hrs} hr${hrs > 1 ? 's' : ''} ${rem} mins`
}

export function formatTime12h(time24: string): string {
  const [hStr, mStr] = time24.split(':')
  const h = Number(hStr)
  const m = Number(mStr)
  const period = h >= 12 ? 'PM' : 'AM'
  const h12 = h % 12 === 0 ? 12 : h % 12
  return `${h12}:${String(m).padStart(2, '0')} ${period}`
}

export function getTodayISO(): string {
  const now = new Date()
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function getWeekdayName(dateStr: string): string {
  const [y, m, d] = dateStr.split('-').map(Number)
  const dt = new Date(y, m - 1, d)
  return dt.toLocaleDateString('en-US', { weekday: 'long' })
}

export function formatDateReadable(dateStr: string): string {
  const [y, m, d] = dateStr.split('-').map(Number)
  const dt = new Date(y, m - 1, d)
  return dt.toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

export function generateBookingCode(): string {
  const rand = Math.floor(1000 + Math.random() * 9000)
  return `REB-${rand}`
}

export function buildGoogleCalendarUrl(params: {
  title: string
  date: string // YYYY-MM-DD
  startTime: string // HH:mm
  endTime: string // HH:mm
  location: string
  details: string
}): string {
  const cleanDate = params.date.replace(/-/g, '')
  const cleanStart = params.startTime.replace(/:/g, '') + '00'
  const cleanEnd = params.endTime.replace(/:/g, '') + '00'
  const url = new URL('https://calendar.google.com/calendar/render')
  url.searchParams.set('action', 'TEMPLATE')
  url.searchParams.set('text', params.title)
  url.searchParams.set('dates', `${cleanDate}T${cleanStart}/${cleanDate}T${cleanEnd}`)
  url.searchParams.set('location', params.location)
  url.searchParams.set('details', params.details)
  return url.toString()
}

export function buildWhatsAppUrl(phoneRaw: string, message: string): string {
  return `https://wa.me/${phoneRaw}?text=${encodeURIComponent(message)}`
}
