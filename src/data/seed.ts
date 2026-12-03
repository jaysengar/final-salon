import type {
  Booking,
  GalleryItem,
  GoogleReview,
  Offer,
  SalonSettings,
  Service,
  SlotBlock,
  StaffMember,
} from '../types'
import { REBORN_SERVICES } from './rebornServices'

const envMapUrl = (import.meta.env.VITE_GOOGLE_MAPS_EMBED_URL as string | undefined) || ''

function resolveEmbedUrl(raw: string): string {
  if (raw.includes('output=embed') || raw.includes('/maps/embed')) {
    return raw
  }
  const coordMatch = raw.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/)
  if (coordMatch) {
    return `https://www.google.com/maps?q=${coordMatch[1]},${coordMatch[2]}&z=17&output=embed`
  }
  return 'https://www.google.com/maps?q=Reborn+Unisex+Salon+%26+Academy+Mhow&z=17&output=embed'
}

export const SALON_PROFILE = {
  name: 'Reborn Unisex Salon',
  tagline: 'Hair, Skin, Nails, Bridal, Mehndi & Tattoos',
  city: 'Mhow, Madhya Pradesh',
  address: 'Reborn Unisex Salon & Academy, Mhow, Madhya Pradesh 453441',
  phoneDisplay: '+91 96696 75254',
  secondaryPhoneDisplay: '+91 88176 99560',
  phoneRaw: '919669675254',
  email: 'concierge@rebornunisexsalon.in',
  website: 'https://saloon-taupe.vercel.app/',
  hoursDisplay: 'Mon – Sun: 10:00 AM – 9:00 PM',
  instagramHandle: '@rebornunisexsalon',
  mapEmbedUrl: resolveEmbedUrl(envMapUrl),
  mapDirectionsUrl:
    envMapUrl ||
    'https://www.google.com/maps/place/Reborn+Unisex+Salon+%26+Academy/@22.5570539,75.7585368,17z',
}

export const SEED_SERVICES: Service[] = REBORN_SERVICES

export const SEED_STAFF: StaffMember[] = [
  {
    id: 'stf-aarav',
    name: 'Aarav Malhotra',
    role: 'Creative Hair Director',
    specialty: 'Precision Cuts, Majirel & INOA Hair Colour, Keratin & Nanoplastia',
    experience_years: 9,
    avatar_url: '/images/gallery-hair.jpg',
    off_day: 'Tuesday',
    working_start: '10:00',
    working_end: '20:30',
    is_active: true,
  },
  {
    id: 'stf-meera',
    name: 'Meera Deshmukh',
    role: 'Lead Dermal & Skin Aesthetician',
    specialty: 'Korean Glass Skin, O3+ & Hydra Facials, Body Polishing & Waxing',
    experience_years: 7,
    avatar_url: '/images/gallery-spa-suite.jpg',
    off_day: 'Monday',
    working_start: '10:00',
    working_end: '20:00',
    is_active: true,
  },
  {
    id: 'stf-kabir',
    name: 'Kabir Sethi',
    role: 'Master Barber & Groom Specialist',
    specialty: 'Men’s Cuts, Beard Sculpting, Groom Packages & Tattoo Consultations',
    experience_years: 6,
    avatar_url: '/images/gallery-barber-chair.jpg',
    off_day: 'Wednesday',
    working_start: '10:30',
    working_end: '21:00',
    is_active: true,
  },
  {
    id: 'stf-ananya',
    name: 'Ananya Krishnan',
    role: 'Bridal, Nail & Mehndi Artist',
    specialty: 'HD Bridal Makeup, Gel & Acrylic Nail Extensions, Bridal Mehndi & Draping',
    experience_years: 8,
    avatar_url: '/images/hero-bright.jpg',
    off_day: 'Thursday',
    working_start: '10:00',
    working_end: '20:30',
    is_active: true,
  },
]

const todayStr = new Date().toISOString().split('T')[0]

export const SEED_BOOKINGS: Booking[] = [
  {
    id: 'bkg-101',
    booking_code: 'REB-8421',
    customer_name: 'Riya Sharma',
    customer_phone: '9669671234',
    notes: 'Prefers subtle layers and L’Oréal straight blow-dry.',
    staff_id: 'stf-aarav',
    service_ids: ['reb-women-layer-cut', 'reb-wash-loreal-straight'],
    total_price: 1050,
    total_duration: 80,
    booking_date: todayStr,
    start_time: '11:00',
    end_time: '12:20',
    payment_mode: 'Online UPI/Card via Razorpay',
    status: 'Completed',
    is_walk_in: false,
    created_at: new Date(Date.now() - 4 * 3600 * 1000).toISOString(),
  },
  {
    id: 'bkg-102',
    booking_code: 'REB-8422',
    customer_name: 'Vikram Joshi',
    customer_phone: '9826011223',
    notes: 'Men’s haircut + beard trim.',
    staff_id: 'stf-kabir',
    service_ids: ['reb-men-haircut', 'reb-beard-trim'],
    total_price: 450,
    total_duration: 50,
    booking_date: todayStr,
    start_time: '14:00',
    end_time: '14:50',
    payment_mode: 'Pay at Salon',
    status: 'Confirmed',
    is_walk_in: false,
    created_at: new Date(Date.now() - 2 * 3600 * 1000).toISOString(),
  },
  {
    id: 'bkg-103',
    booking_code: 'REB-8423',
    customer_name: 'Nandini Verma',
    customer_phone: '9930445566',
    notes: 'Sensitive skin — check before D-Tan.',
    staff_id: 'stf-meera',
    service_ids: ['reb-facial-korean-glass'],
    total_price: 3000,
    total_duration: 50,
    booking_date: todayStr,
    start_time: '16:30',
    end_time: '17:20',
    payment_mode: 'Pay at Salon',
    status: 'Confirmed',
    is_walk_in: true,
    created_at: new Date(Date.now() - 1 * 3600 * 1000).toISOString(),
  },
  {
    id: 'bkg-104',
    booking_code: 'REB-8424',
    customer_name: 'Priya Patel',
    customer_phone: '9867788990',
    notes: 'Gel polish on natural nails (hands).',
    staff_id: 'stf-ananya',
    service_ids: ['reb-nail-gel-polish', 'reb-mani-classic'],
    total_price: 1650,
    total_duration: 75,
    booking_date: todayStr,
    start_time: '18:00',
    end_time: '19:15',
    payment_mode: 'Online UPI/Card via Razorpay',
    status: 'Confirmed',
    is_walk_in: false,
    created_at: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
  },
]

export const SEED_REVIEWS: GoogleReview[] = [
  {
    id: 'rev-1',
    google_review_id: 'seed_rev_1',
    author_name: 'Shruti Tiwari',
    author_photo: '',
    rating: 5,
    text: 'Best salon in Mhow! Got the Korean Glass Skin Facial and L’Oréal Hair Spa done — super hygienic, transparent pricing, and zero rushing.',
    relative_time: '4 days ago',
    synced_at: new Date().toISOString(),
  },
  {
    id: 'rev-2',
    google_review_id: 'seed_rev_2',
    author_name: 'Siddharth Patidar',
    author_photo: '',
    rating: 5,
    text: 'Booked the Men’s Haircut & Beard Trimming online. Right on time, includes a relaxing wash, and very reasonable rates.',
    relative_time: '1 week ago',
    synced_at: new Date().toISOString(),
  },
  {
    id: 'rev-3',
    google_review_id: 'seed_rev_3',
    author_name: 'Pooja Rathore',
    author_photo: '',
    rating: 5,
    text: 'Booked our sister’s Signature Bridal Package & Mehndi here. HD makeup stayed flawless all night and the gel nail extensions looked gorgeous.',
    relative_time: '2 weeks ago',
    synced_at: new Date().toISOString(),
  },
  {
    id: 'rev-4',
    google_review_id: 'seed_rev_4',
    author_name: 'Karanvir Chauhan',
    author_photo: '',
    rating: 4.9,
    text: 'Took the Signature Groom Package before my wedding. Everything from O3+/Korean facial to classic pedicure was well coordinated.',
    relative_time: '3 weeks ago',
    synced_at: new Date().toISOString(),
  },
]

export const SEED_OFFERS: Offer[] = [
  {
    id: 'off-facial-dtan-o3',
    title: 'O3+ Facial & O3+ D-Tan Combo',
    description:
      'Pair our signature O3+ Facial (₹3,000) with O3+ D-Tan (₹1,000) for instant brightening and even skin tone.',
    original_price: 4000,
    discount_price: 3500,
    service_ids: ['reb-combo-o3-dtan'],
    valid_till: '2027-03-31',
    tag: 'Save ₹500',
    is_active: true,
  },
  {
    id: 'off-groom-signature',
    title: 'Signature Groom Complete Package',
    description:
      'Haircut, Beard Trimming, Shaving, Basic Hairstyling, 1x Korean Facial, Classic Mani-Pedi & Collagen Hair Spa.',
    original_price: 12500,
    discount_price: 11000,
    service_ids: ['reb-groom-pkg-signature'],
    valid_till: '2027-06-30',
    tag: 'Most Popular',
    is_active: true,
  },
  {
    id: 'off-bridal-signature',
    title: 'Signature Bridal Complete Package',
    description:
      'HD Bridal Makeup, Bridal Hairstyling, Saree Draping, Korean Premium Facial, Classic Mani-Pedi, Collagen Spa, Waxing, Global Colour, Nanoplastia & Nail Extensions.',
    original_price: 46000,
    discount_price: 40000,
    service_ids: ['reb-bridal-pkg-signature'],
    valid_till: '2027-06-30',
    tag: 'Bridal Exclusive',
    is_active: true,
  },
]

export const SEED_SLOT_BLOCKS: SlotBlock[] = []

export const SEED_SETTINGS: SalonSettings = {
  google_place_id: '',
  google_api_key: '',
  overall_rating: 4.9,
  total_review_count: 342,
  last_reviews_sync: new Date().toISOString(),
}

export const GALLERY_ITEMS: GalleryItem[] = [
  {
    id: 'gal-1',
    title: 'Main Unisex Styling Floor',
    category: 'Ambience',
    image_url: '/images/hero-bright.jpg',
    caption: 'Bright modern styling stations at Reborn Unisex Salon & Academy, Mhow.',
    stylist_note: 'Cuts, Blow-Dry, Majirel & INOA Hair Colour.',
  },
  {
    id: 'gal-2',
    title: 'Precision Cuts & Texture Craft',
    category: 'Hair',
    image_url: '/images/gallery-hair.jpg',
    caption: 'Bespoke haircuts, Keratin, Hair Botox & Nanoplastia smoothing rituals.',
    stylist_note: 'Crafted by Aarav Malhotra · Hair Treatments & Spa',
  },
  {
    id: 'gal-3',
    title: 'Men’s Grooming & Beard Lounge',
    category: 'Transformations',
    image_url: '/images/gallery-barber-chair.jpg',
    caption: 'Men’s Haircuts, Beard Trimming, Shaving & Complete Groom Packages.',
    stylist_note: 'Crafted by Kabir Sethi · Groom Lounge',
  },
  {
    id: 'gal-4',
    title: 'Dermal & Facial Sanctuary',
    category: 'Skin',
    image_url: '/images/gallery-skin.jpg',
    caption: 'Korean Glass Skin, O3+, Hydra Facial & Advanced Device Treatments.',
    stylist_note: 'Curated by Meera Deshmukh · Private Suite',
  },
  {
    id: 'gal-5',
    title: 'Hair Spa & Scalp Care Ritual',
    category: 'Hair',
    image_url: '/images/gallery-transform.jpg',
    caption: 'L’Oréal, Moroccan, Collagen & Keratin Protein Hair Spa with soothing steam.',
    stylist_note: 'Includes wash, massage & basic blow-dry',
  },
  {
    id: 'gal-6',
    title: 'Reborn Salon & Academy Lounge',
    category: 'Ambience',
    image_url: '/images/hero-salon.jpg',
    caption: 'Spacious manicure, pedicure, nail art, mehndi & tattoo consultation studio.',
    stylist_note: 'Mhow, Madhya Pradesh',
  },
]
