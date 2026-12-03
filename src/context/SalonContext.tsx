import React, { createContext, useContext, useEffect, useState } from 'react'
import {
  SEED_BOOKINGS,
  SEED_OFFERS,
  SEED_REVIEWS,
  SEED_SERVICES,
  SEED_SETTINGS,
  SEED_SLOT_BLOCKS,
  SEED_STAFF,
} from '../data/seed'
import { generateBookingCode } from '../lib/formatters'
import { isSupabaseConfigured, supabase } from '../lib/supabase'
import type {
  Booking,
  BookingStatus,
  GoogleReview,
  Offer,
  SalonSettings,
  Service,
  SlotBlock,
  StaffMember,
} from '../types'

const STORAGE_KEY = 'reborn_salon_state_v1'
const ADMIN_SESSION_KEY = 'reborn_admin_unlocked'

interface StoredState {
  services: Service[]
  staff: StaffMember[]
  bookings: Booking[]
  reviews: GoogleReview[]
  offers: Offer[]
  slotBlocks: SlotBlock[]
  settings: SalonSettings
}

function loadInitialState(): StoredState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<StoredState>
      return {
        services: parsed.services?.length ? parsed.services : SEED_SERVICES,
        staff: parsed.staff?.length ? parsed.staff : SEED_STAFF,
        bookings: parsed.bookings ?? SEED_BOOKINGS,
        reviews: parsed.reviews?.length ? parsed.reviews : SEED_REVIEWS,
        offers: parsed.offers?.length ? parsed.offers : SEED_OFFERS,
        slotBlocks: parsed.slotBlocks ?? SEED_SLOT_BLOCKS,
        settings: parsed.settings ?? SEED_SETTINGS,
      }
    }
  } catch {
    // ignore storage errors
  }
  return {
    services: SEED_SERVICES,
    staff: SEED_STAFF,
    bookings: SEED_BOOKINGS,
    reviews: SEED_REVIEWS,
    offers: SEED_OFFERS,
    slotBlocks: SEED_SLOT_BLOCKS,
    settings: SEED_SETTINGS,
  }
}

interface BookingDraft {
  serviceIds: string[]
  staffId: string | 'any'
  claimedOfferId: string | null
}

interface SalonContextValue extends StoredState {
  isLoading: boolean
  isLiveSupabase: boolean
  bookingDraft: BookingDraft
  toggleDraftService: (serviceId: string) => void
  setDraftServices: (serviceIds: string[]) => void
  setDraftStaff: (staffId: string | 'any') => void
  claimOfferIntoDraft: (offer: Offer) => void
  clearBookingDraft: () => void

  createBooking: (
    payload: Omit<Booking, 'id' | 'booking_code' | 'created_at' | 'status'>
  ) => Promise<Booking>
  updateBookingStatus: (bookingId: string, status: BookingStatus) => Promise<void>

  addStaff: (member: Omit<StaffMember, 'id'>) => Promise<void>
  updateStaff: (id: string, patch: Partial<StaffMember>) => Promise<void>
  deleteStaff: (id: string) => Promise<void>

  addService: (service: Omit<Service, 'id'>) => Promise<void>
  updateService: (id: string, patch: Partial<Service>) => Promise<void>
  deleteService: (id: string) => Promise<void>

  addOffer: (offer: Omit<Offer, 'id'>) => Promise<void>
  updateOffer: (id: string, patch: Partial<Offer>) => Promise<void>
  deleteOffer: (id: string) => Promise<void>

  addSlotBlock: (block: Omit<SlotBlock, 'id'>) => Promise<void>
  deleteSlotBlock: (id: string) => Promise<void>

  syncGoogleReviews: (placeId: string, apiKey: string) => Promise<{ ok: boolean; message: string }>

  isAdminAuthenticated: boolean
  loginWithPin: (pin: string) => boolean
  loginWithSupabase: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>
  logoutAdmin: () => Promise<void>
}

const SalonContext = createContext<SalonContextValue | null>(null)

export function SalonProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<StoredState>(loadInitialState)
  const [isLoading, setIsLoading] = useState<boolean>(isSupabaseConfigured)
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState<boolean>(() => {
    return sessionStorage.getItem(ADMIN_SESSION_KEY) === 'true'
  })

  const [bookingDraft, setBookingDraft] = useState<BookingDraft>({
    serviceIds: [],
    staffId: 'any',
    claimedOfferId: null,
  })

  // Persist to localStorage whenever state updates
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch {
      // ignore quota issues
    }
  }, [state])

  // Hydrate from Supabase when configured
  useEffect(() => {
    if (!supabase) {
      setIsLoading(false)
      return
    }
    const client = supabase

    async function hydrate() {
      try {
        const [srvRes, stfRes, bkgRes, revRes, offRes, blkRes, setRes] = await Promise.all([
          client.from('services').select('*').order('created_at', { ascending: true }),
          client.from('staff').select('*').order('created_at', { ascending: true }),
          client.from('bookings').select('*').order('booking_date', { ascending: false }),
          client.from('google_reviews').select('*').order('synced_at', { ascending: false }),
          client.from('offers').select('*').order('created_at', { ascending: false }),
          client.from('slot_blocks').select('*').order('block_date', { ascending: true }),
          client.from('salon_settings').select('*').eq('id', 1).maybeSingle(),
        ])

        setState((prev) => ({
          services: srvRes.data?.length ? (srvRes.data as Service[]) : prev.services,
          staff: stfRes.data?.length ? (stfRes.data as StaffMember[]) : prev.staff,
          bookings: bkgRes.data ? (bkgRes.data as Booking[]) : prev.bookings,
          reviews: revRes.data?.length ? (revRes.data as GoogleReview[]) : prev.reviews,
          offers: offRes.data?.length ? (offRes.data as Offer[]) : prev.offers,
          slotBlocks: blkRes.data ? (blkRes.data as SlotBlock[]) : prev.slotBlocks,
          settings: setRes.data
            ? {
                ...prev.settings,
                google_place_id: setRes.data.google_place_id || prev.settings.google_place_id,
                overall_rating: Number(setRes.data.overall_rating || prev.settings.overall_rating),
                total_review_count: Number(
                  setRes.data.total_review_count || prev.settings.total_review_count
                ),
                last_reviews_sync: setRes.data.last_reviews_sync || prev.settings.last_reviews_sync,
              }
            : prev.settings,
        }))

        const { data: sessionData } = await client.auth.getSession()
        if (sessionData.session) {
          setIsAdminAuthenticated(true)
        }
      } catch {
        // Fallback to seed/local state gracefully
      } finally {
        setIsLoading(false)
      }
    }

    hydrate()
  }, [])

  const toggleDraftService = (serviceId: string) => {
    setBookingDraft((prev) => {
      const exists = prev.serviceIds.includes(serviceId)
      const next = exists
        ? prev.serviceIds.filter((id) => id !== serviceId)
        : [...prev.serviceIds, serviceId]
      return { ...prev, serviceIds: next, claimedOfferId: null }
    })
  }

  const setDraftServices = (serviceIds: string[]) => {
    setBookingDraft((prev) => ({ ...prev, serviceIds, claimedOfferId: null }))
  }

  const setDraftStaff = (staffId: string | 'any') => {
    setBookingDraft((prev) => ({ ...prev, staffId }))
  }

  const claimOfferIntoDraft = (offer: Offer) => {
    setBookingDraft((prev) => ({
      ...prev,
      serviceIds: offer.service_ids.length ? offer.service_ids : prev.serviceIds,
      claimedOfferId: offer.id,
    }))
  }

  const clearBookingDraft = () => {
    setBookingDraft({ serviceIds: [], staffId: 'any', claimedOfferId: null })
  }

  const createBooking: SalonContextValue['createBooking'] = async (payload) => {
    const newBooking: Booking = {
      ...payload,
      id: crypto.randomUUID(),
      booking_code: generateBookingCode(),
      status: 'Confirmed',
      created_at: new Date().toISOString(),
    }

    if (supabase) {
      const { data, error } = await supabase
        .from('bookings')
        .insert([
          {
            booking_code: newBooking.booking_code,
            customer_name: newBooking.customer_name,
            customer_phone: newBooking.customer_phone,
            notes: newBooking.notes,
            staff_id: newBooking.staff_id,
            service_ids: newBooking.service_ids,
            total_price: newBooking.total_price,
            total_duration: newBooking.total_duration,
            booking_date: newBooking.booking_date,
            start_time: newBooking.start_time,
            end_time: newBooking.end_time,
            payment_mode: newBooking.payment_mode,
            status: newBooking.status,
            is_walk_in: Boolean(newBooking.is_walk_in),
          },
        ])
        .select()
        .single()

      if (!error && data) {
        const saved = data as Booking
        setState((prev) => ({ ...prev, bookings: [saved, ...prev.bookings] }))
        return saved
      }
    }

    setState((prev) => ({ ...prev, bookings: [newBooking, ...prev.bookings] }))
    return newBooking
  }

  const updateBookingStatus = async (bookingId: string, status: BookingStatus) => {
    if (supabase) {
      await supabase.from('bookings').update({ status }).eq('id', bookingId)
    }
    setState((prev) => ({
      ...prev,
      bookings: prev.bookings.map((b) => (b.id === bookingId ? { ...b, status } : b)),
    }))
  }

  const addStaff = async (member: Omit<StaffMember, 'id'>) => {
    const created: StaffMember = { ...member, id: `stf-${crypto.randomUUID().slice(0, 8)}` }
    if (supabase) {
      const { data, error } = await supabase.from('staff').insert([member]).select().single()
      if (!error && data) {
        setState((prev) => ({ ...prev, staff: [...prev.staff, data as StaffMember] }))
        return
      }
    }
    setState((prev) => ({ ...prev, staff: [...prev.staff, created] }))
  }

  const updateStaff = async (id: string, patch: Partial<StaffMember>) => {
    if (supabase) {
      await supabase.from('staff').update(patch).eq('id', id)
    }
    setState((prev) => ({
      ...prev,
      staff: prev.staff.map((s) => (s.id === id ? { ...s, ...patch } : s)),
    }))
  }

  const deleteStaff = async (id: string) => {
    if (supabase) {
      await supabase.from('staff').delete().eq('id', id)
    }
    setState((prev) => ({
      ...prev,
      staff: prev.staff.filter((s) => s.id !== id),
    }))
  }

  const addService = async (service: Omit<Service, 'id'>) => {
    const created: Service = { ...service, id: `srv-${crypto.randomUUID().slice(0, 8)}` }
    if (supabase) {
      const { data, error } = await supabase.from('services').insert([service]).select().single()
      if (!error && data) {
        setState((prev) => ({ ...prev, services: [...prev.services, data as Service] }))
        return
      }
    }
    setState((prev) => ({ ...prev, services: [...prev.services, created] }))
  }

  const updateService = async (id: string, patch: Partial<Service>) => {
    if (supabase) {
      await supabase.from('services').update(patch).eq('id', id)
    }
    setState((prev) => ({
      ...prev,
      services: prev.services.map((s) => (s.id === id ? { ...s, ...patch } : s)),
    }))
  }

  const deleteService = async (id: string) => {
    if (supabase) {
      await supabase.from('services').delete().eq('id', id)
    }
    setState((prev) => ({
      ...prev,
      services: prev.services.filter((s) => s.id !== id),
    }))
  }

  const addOffer = async (offer: Omit<Offer, 'id'>) => {
    const created: Offer = { ...offer, id: `off-${crypto.randomUUID().slice(0, 8)}` }
    if (supabase) {
      const { data, error } = await supabase.from('offers').insert([offer]).select().single()
      if (!error && data) {
        setState((prev) => ({ ...prev, offers: [data as Offer, ...prev.offers] }))
        return
      }
    }
    setState((prev) => ({ ...prev, offers: [created, ...prev.offers] }))
  }

  const updateOffer = async (id: string, patch: Partial<Offer>) => {
    if (supabase) {
      await supabase.from('offers').update(patch).eq('id', id)
    }
    setState((prev) => ({
      ...prev,
      offers: prev.offers.map((o) => (o.id === id ? { ...o, ...patch } : o)),
    }))
  }

  const deleteOffer = async (id: string) => {
    if (supabase) {
      await supabase.from('offers').delete().eq('id', id)
    }
    setState((prev) => ({
      ...prev,
      offers: prev.offers.filter((o) => o.id !== id),
    }))
  }

  const addSlotBlock = async (block: Omit<SlotBlock, 'id'>) => {
    const created: SlotBlock = { ...block, id: `blk-${crypto.randomUUID().slice(0, 8)}` }
    if (supabase) {
      const { data, error } = await supabase.from('slot_blocks').insert([block]).select().single()
      if (!error && data) {
        setState((prev) => ({ ...prev, slotBlocks: [...prev.slotBlocks, data as SlotBlock] }))
        return
      }
    }
    setState((prev) => ({ ...prev, slotBlocks: [...prev.slotBlocks, created] }))
  }

  const deleteSlotBlock = async (id: string) => {
    if (supabase) {
      await supabase.from('slot_blocks').delete().eq('id', id)
    }
    setState((prev) => ({
      ...prev,
      slotBlocks: prev.slotBlocks.filter((b) => b.id !== id),
    }))
  }

  const syncGoogleReviews = async (
    placeId: string,
    apiKey: string
  ): Promise<{ ok: boolean; message: string }> => {
    const now = new Date().toISOString()

    if (supabase && placeId.trim() && apiKey.trim()) {
      const { data, error } = await supabase.functions.invoke('sync-google-reviews', {
        body: { placeId: placeId.trim(), apiKey: apiKey.trim() },
      })

      if (error) {
        return { ok: false, message: error.message }
      }

      const { data: freshReviews } = await supabase
        .from('google_reviews')
        .select('*')
        .order('synced_at', { ascending: false })

      setState((prev) => ({
        ...prev,
        reviews: (freshReviews as GoogleReview[]) || prev.reviews,
        settings: {
          ...prev.settings,
          google_place_id: placeId.trim(),
          google_api_key: apiKey.trim(),
          overall_rating: data?.rating ?? prev.settings.overall_rating,
          total_review_count: data?.totalReviews ?? prev.settings.total_review_count,
          last_reviews_sync: now,
        },
      }))

      return {
        ok: true,
        message: `Synced ${data?.synced ?? 0} latest Google reviews into Supabase cache.`,
      }
    }

    // Local / unconfigured fallback: persist Place ID & simulate cache refresh timestamp
    setState((prev) => ({
      ...prev,
      reviews: prev.reviews.map((r) => ({ ...r, synced_at: now })),
      settings: {
        ...prev.settings,
        google_place_id: placeId.trim(),
        google_api_key: apiKey.trim(),
        last_reviews_sync: now,
      },
    }))

    return {
      ok: true,
      message: isSupabaseConfigured
        ? 'Place configuration saved locally. Provide both Place ID and API Key to call Google Places Edge Function.'
        : 'Saved Place ID & refreshed local review cache timestamp (connect Supabase env keys for live Google Places Edge Function sync).',
    }
  }

  const loginWithPin = (pin: string) => {
    const expected = (import.meta.env.VITE_ADMIN_PIN as string | undefined) || '2468'
    if (pin.trim() === expected) {
      setIsAdminAuthenticated(true)
      sessionStorage.setItem(ADMIN_SESSION_KEY, 'true')
      return true
    }
    return false
  }

  const loginWithSupabase = async (email: string, password: string) => {
    if (!supabase) {
      return { ok: false, error: 'Supabase is not configured. Use Admin PIN (2468) instead.' }
    }
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) return { ok: false, error: error.message }
    setIsAdminAuthenticated(true)
    sessionStorage.setItem(ADMIN_SESSION_KEY, 'true')
    return { ok: true }
  }

  const logoutAdmin = async () => {
    if (supabase) {
      await supabase.auth.signOut()
    }
    setIsAdminAuthenticated(false)
    sessionStorage.removeItem(ADMIN_SESSION_KEY)
  }

  return (
    <SalonContext.Provider
      value={{
        ...state,
        isLoading,
        isLiveSupabase: isSupabaseConfigured,
        bookingDraft,
        toggleDraftService,
        setDraftServices,
        setDraftStaff,
        claimOfferIntoDraft,
        clearBookingDraft,
        createBooking,
        updateBookingStatus,
        addStaff,
        updateStaff,
        deleteStaff,
        addService,
        updateService,
        deleteService,
        addOffer,
        updateOffer,
        deleteOffer,
        addSlotBlock,
        deleteSlotBlock,
        syncGoogleReviews,
        isAdminAuthenticated,
        loginWithPin,
        loginWithSupabase,
        logoutAdmin,
      }}
    >
      {children}
    </SalonContext.Provider>
  )
}

export function useSalon() {
  const ctx = useContext(SalonContext)
  if (!ctx) throw new Error('useSalon must be used inside SalonProvider')
  return ctx
}
