export type ServiceCategory =
  | 'Cuts & Styling'
  | 'Hair Colour'
  | 'Hair Treatments & Spa'
  | 'Facials & Skin Care'
  | 'Threading & Waxing'
  | 'Manicure & Pedicure'
  | 'Nail Extensions & Nail Art'
  | 'Makeup & Hairstyling'
  | 'Groom Services & Packages'
  | 'Bridal Services & Packages'
  | 'Mehndi'
  | 'Tattoos'

export type PriceQualifier = 'fixed' | 'from' | 'up_to' | 'custom_quote'

export type WeekdayName =
  | 'Monday'
  | 'Tuesday'
  | 'Wednesday'
  | 'Thursday'
  | 'Friday'
  | 'Saturday'
  | 'Sunday'
  | 'None'

export type PaymentMode = 'Pay at Salon' | 'Online UPI/Card via Razorpay'

export type BookingStatus = 'Confirmed' | 'Completed' | 'Cancelled' | 'No-Show'

export interface Service {
  id: string
  name: string
  category: ServiceCategory
  subcategory?: string
  price_inr: number
  price_qualifier?: PriceQualifier
  unit_label?: string
  duration_mins: number
  description: string
  image_url?: string
  is_trending?: boolean
  is_active: boolean
}

export interface StaffMember {
  id: string
  name: string
  role: string
  specialty: string
  experience_years: number
  avatar_url: string
  off_day: WeekdayName
  working_start: string // HH:mm
  working_end: string // HH:mm
  is_active: boolean
}

export interface Booking {
  id: string
  booking_code: string
  customer_name: string
  customer_phone: string
  notes: string
  staff_id: string | null
  service_ids: string[]
  total_price: number
  total_duration: number
  booking_date: string // YYYY-MM-DD
  start_time: string // HH:mm
  end_time: string // HH:mm
  payment_mode: PaymentMode
  status: BookingStatus
  is_walk_in?: boolean
  created_at: string
}

export interface GoogleReview {
  id: string
  google_review_id: string
  author_name: string
  author_photo: string
  rating: number
  text: string
  relative_time: string
  synced_at: string
}

export interface Offer {
  id: string
  title: string
  description: string
  original_price: number
  discount_price: number
  service_ids: string[]
  valid_till: string // YYYY-MM-DD
  tag: string
  is_active: boolean
}

export interface SlotBlock {
  id: string
  block_date: string // YYYY-MM-DD
  staff_id: string | null // null = entire salon holiday/block
  is_full_day: boolean
  start_time: string | null // HH:mm
  end_time: string | null // HH:mm
  reason: string
}

export interface SalonSettings {
  google_place_id: string
  google_api_key: string
  overall_rating: number
  total_review_count: number
  last_reviews_sync: string
}

export interface GalleryItem {
  id: string
  title: string
  category: 'Hair' | 'Skin' | 'Ambience' | 'Transformations'
  image_url: string
  caption: string
  stylist_note: string
}
