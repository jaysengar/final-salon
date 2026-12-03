import React, { useState } from 'react'
import { CalendarX2, RefreshCw, ShieldAlert, Star, Trash2 } from 'lucide-react'
import { useSalon } from '../../context/SalonContext'
import { formatDateReadable, formatTime12h, getTodayISO } from '../../lib/formatters'

export function AdminSettingsTab() {
  const {
    settings,
    reviews,
    staff,
    slotBlocks,
    syncGoogleReviews,
    addSlotBlock,
    deleteSlotBlock,
  } = useSalon()

  // Google Reviews Sync form
  const [placeId, setPlaceId] = useState(settings.google_place_id)
  const [apiKey, setApiKey] = useState(settings.google_api_key)
  const [syncing, setSyncing] = useState(false)
  const [syncNotice, setSyncNotice] = useState<{ ok: boolean; text: string } | null>(null)

  // Slot Blocker form
  const [blockDate, setBlockDate] = useState(getTodayISO())
  const [blockStaffId, setBlockStaffId] = useState<string>('all')
  const [isFullDay, setIsFullDay] = useState(true)
  const [blockStart, setBlockStart] = useState('14:00')
  const [blockEnd, setBlockEnd] = useState('17:00')
  const [blockReason, setBlockReason] = useState('Studio Holiday')

  const handleSync = async (e: React.FormEvent) => {
    e.preventDefault()
    setSyncing(true)
    setSyncNotice(null)
    const res = await syncGoogleReviews(placeId, apiKey)
    setSyncNotice({ ok: res.ok, text: res.message })
    setSyncing(false)
  }

  const handleAddBlock = async (e: React.FormEvent) => {
    e.preventDefault()
    await addSlotBlock({
      block_date: blockDate,
      staff_id: blockStaffId === 'all' ? null : blockStaffId,
      is_full_day: isFullDay,
      start_time: isFullDay ? null : blockStart,
      end_time: isFullDay ? null : blockEnd,
      reason: blockReason.trim() || 'Blocked by Admin',
    })
    setBlockReason('Blocked by Admin')
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      {/* Google Reviews Sync Settings */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-[#1E293B]">Google Reviews Sync Settings</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Connect your Google Business Profile Place ID to cache reviews inside Supabase
              (`google_reviews` table) and stay under API quotas.
            </p>
          </div>
          <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#FAF9F6] border border-slate-200 text-xs font-bold text-[#1E293B] shrink-0">
            <Star className="w-3.5 h-3.5 fill-[#C59D5F] text-[#C59D5F]" />
            {Number(settings.overall_rating).toFixed(1)} ({reviews.length} cached)
          </div>
        </div>

        <form onSubmit={handleSync} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              GOOGLE_PLACE_ID
            </label>
            <input
              type="text"
              value={placeId}
              onChange={(e) => setPlaceId(e.target.value)}
              placeholder="e.g., ChIJN1t_tDeuEmsRUsoyG83frY4"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF9F6] border border-slate-200 text-sm font-mono"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Google Places API Key
            </label>
            <input
              type="password"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="AIzaSy..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF9F6] border border-slate-200 text-sm font-mono"
            />
          </div>

          {syncNotice && (
            <p
              className={`text-xs font-medium px-3.5 py-2.5 rounded-xl border ${
                syncNotice.ok
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  : 'bg-rose-50 border-rose-200 text-rose-800'
              }`}
            >
              {syncNotice.text}
            </p>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <span className="text-[11px] text-slate-500">
              Last synced:{' '}
              {new Date(settings.last_reviews_sync).toLocaleString('en-IN', {
                dateStyle: 'medium',
                timeStyle: 'short',
              })}
            </span>
            <button
              type="submit"
              disabled={syncing}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0F766E] hover:bg-[#0D655E] disabled:opacity-60 text-white text-sm font-semibold cursor-pointer"
            >
              <RefreshCw className={`w-4 h-4 ${syncing ? 'animate-spin' : ''}`} />
              {syncing ? 'Syncing...' : 'Sync Reviews Now'}
            </button>
          </div>
        </form>

        <div className="bg-[#FAF9F6] border border-slate-200/80 rounded-xl p-4 text-xs text-slate-600 leading-relaxed">
          <strong className="text-[#1E293B]">Automated Daily Cron:</strong> Deploy{' '}
          <code className="px-1 py-0.5 bg-white border border-slate-200 rounded">
            supabase/functions/sync-google-reviews
          </code>{' '}
          and enable the <code className="px-1 py-0.5 bg-white border border-slate-200 rounded">pg_cron</code>{' '}
          schedule included in{' '}
          <code className="px-1 py-0.5 bg-white border border-slate-200 rounded">
            001_initial_schema.sql
          </code>{' '}
          to refresh reviews daily at 3:00 AM IST.
        </div>
      </section>

      {/* Slot Blocker */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
        <div>
          <h2 className="text-lg font-bold text-[#1E293B]">Slot Blocker &amp; Holidays</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Block full holiday dates or custom staff hours. Blocked slots immediately disable on the
            customer booking calendar.
          </p>
        </div>

        <form onSubmit={handleAddBlock} className="space-y-4 bg-[#FAF9F6] border border-slate-200 rounded-xl p-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Date *</label>
              <input
                type="date"
                required
                min={getTodayISO()}
                value={blockDate}
                onChange={(e) => setBlockDate(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-sm tabular-nums"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Applies To</label>
              <select
                value={blockStaffId}
                onChange={(e) => setBlockStaffId(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-sm"
              >
                <option value="all">Entire Salon (Holiday / Closure)</option>
                {staff.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#1E293B] cursor-pointer">
              <input
                type="checkbox"
                checked={isFullDay}
                onChange={(e) => setIsFullDay(e.target.checked)}
                className="accent-[#0F766E]"
              />
              Block Entire Day
            </label>

            {!isFullDay && (
              <div className="flex items-center gap-2">
                <input
                  type="time"
                  value={blockStart}
                  onChange={(e) => setBlockStart(e.target.value)}
                  className="px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 text-xs tabular-nums"
                />
                <span className="text-xs text-slate-500">to</span>
                <input
                  type="time"
                  value={blockEnd}
                  onChange={(e) => setBlockEnd(e.target.value)}
                  className="px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 text-xs tabular-nums"
                />
              </div>
            )}
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5">
            <input
              type="text"
              value={blockReason}
              onChange={(e) => setBlockReason(e.target.value)}
              placeholder="Reason (e.g. Diwali Holiday, Staff Training)"
              className="flex-1 px-3 py-2 rounded-xl bg-white border border-slate-200 text-sm"
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-[#1E293B] hover:bg-slate-800 text-white text-sm font-semibold cursor-pointer shrink-0"
            >
              <CalendarX2 className="w-4 h-4" />
              Block Slot
            </button>
          </div>
        </form>

        {/* Active Blocks List */}
        <div className="space-y-2">
          <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider">
            Active Blocks ({slotBlocks.length})
          </h3>

          {slotBlocks.length === 0 ? (
            <p className="text-xs text-slate-500 py-4 text-center border border-dashed border-slate-200 rounded-xl">
              No custom holiday or staff blocks currently active.
            </p>
          ) : (
            <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden">
              {slotBlocks.map((blk) => {
                const targetStaff = blk.staff_id
                  ? staff.find((s) => s.id === blk.staff_id)?.name ?? 'Staff'
                  : 'Entire Salon'
                return (
                  <div
                    key={blk.id}
                    className="px-4 py-3 bg-white flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <ShieldAlert className="w-3.5 h-3.5 text-[#C59D5F] shrink-0" />
                        <span className="text-sm font-bold text-[#1E293B] tabular-nums">
                          {formatDateReadable(blk.block_date)}
                        </span>
                        <span className="text-xs font-medium text-[#0F766E]">· {targetStaff}</span>
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {blk.is_full_day
                          ? 'Full Day'
                          : `${formatTime12h(blk.start_time || '10:00')} – ${formatTime12h(
                              blk.end_time || '18:00'
                            )}`}{' '}
                        · {blk.reason}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => deleteSlotBlock(blk.id)}
                      aria-label="Remove block"
                      className="p-2 rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </section>
    </div>
  )
}
