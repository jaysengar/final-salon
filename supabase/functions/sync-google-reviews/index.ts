// Supabase Edge Function: sync-google-reviews
// Deploy with: supabase functions deploy sync-google-reviews
// Trigger manually from /admin or automatically via daily pg_cron job.

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.1'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

interface GooglePlaceReview {
  author_name: string
  profile_photo_url?: string
  rating: number
  text: string
  relative_time_description: string
  time: number
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? ''
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    const supabase = createClient(supabaseUrl, serviceRoleKey)

    const body = await req.json().catch(() => ({}))
    const placeId = body.placeId || Deno.env.get('GOOGLE_PLACE_ID')
    const apiKey = body.apiKey || Deno.env.get('GOOGLE_PLACES_API_KEY')

    if (!placeId || !apiKey) {
      return new Response(
        JSON.stringify({ error: 'Missing GOOGLE_PLACE_ID or Google Places API Key.' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    const endpoint = `https://maps.googleapis.com/maps/api/place/details/json?place_id=${encodeURIComponent(
      placeId
    )}&fields=name,rating,user_ratings_total,reviews&reviews_sort=newest&key=${encodeURIComponent(
      apiKey
    )}`

    const googleResp = await fetch(endpoint)
    const googleJson = await googleResp.json()

    if (googleJson.status !== 'OK' || !googleJson.result) {
      return new Response(
        JSON.stringify({
          error: googleJson.error_message || `Google Places returned status: ${googleJson.status}`,
        }),
        { status: 502, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    const reviews: GooglePlaceReview[] = googleJson.result.reviews ?? []
    const now = new Date().toISOString()

    if (reviews.length > 0) {
      const rows = reviews.map((rev) => ({
        google_review_id: `${placeId}_${rev.time}_${rev.author_name.slice(0, 12)}`,
        author_name: rev.author_name,
        author_photo: rev.profile_photo_url ?? '',
        rating: rev.rating,
        text: rev.text,
        relative_time: rev.relative_time_description,
        synced_at: now,
      }))

      const { error: upsertErr } = await supabase
        .from('google_reviews')
        .upsert(rows, { onConflict: 'google_review_id' })

      if (upsertErr) throw upsertErr
    }

    await supabase.from('salon_settings').upsert({
      id: 1,
      google_place_id: placeId,
      overall_rating: googleJson.result.rating ?? 4.9,
      total_review_count: googleJson.result.user_ratings_total ?? reviews.length,
      last_reviews_sync: now,
    })

    return new Response(
      JSON.stringify({
        synced: reviews.length,
        rating: googleJson.result.rating,
        totalReviews: googleJson.result.user_ratings_total,
        syncedAt: now,
      }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  } catch (err) {
    return new Response(
      JSON.stringify({ error: err instanceof Error ? err.message : 'Unexpected sync failure' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
})
