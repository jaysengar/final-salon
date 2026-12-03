import React, { useState } from 'react'
import {
  CalendarClock,
  Lock,
  LogOut,
  Settings,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react'
import { AdminCatalogTab } from '../components/admin/AdminCatalogTab'
import { AdminOverviewTab } from '../components/admin/AdminOverviewTab'
import { AdminSettingsTab } from '../components/admin/AdminSettingsTab'
import { AdminStaffTab } from '../components/admin/AdminStaffTab'
import { useSalon } from '../context/SalonContext'

type AdminTab = 'overview' | 'staff' | 'catalog' | 'settings'

export function AdminPage() {
  const {
    isAdminAuthenticated,
    isLiveSupabase,
    loginWithPin,
    loginWithSupabase,
    logoutAdmin,
  } = useSalon()

  const [activeTab, setActiveTab] = useState<AdminTab>('overview')
  const [pin, setPin] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [authError, setAuthError] = useState('')
  const [loadingAuth, setLoadingAuth] = useState(false)

  const handlePinLogin = (e: React.FormEvent) => {
    e.preventDefault()
    setAuthError('')
    const ok = loginWithPin(pin)
    if (!ok) {
      setAuthError('Invalid Studio PIN. Default preview PIN is 2468.')
    }
  }

  const handleSupabaseLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setAuthError('')
    setLoadingAuth(true)
    const res = await loginWithSupabase(email, password)
    if (!res.ok) setAuthError(res.error || 'Authentication failed.')
    setLoadingAuth(false)
  }

  if (!isAdminAuthenticated) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 md:py-24">
        <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm">
          <div className="w-12 h-12 rounded-2xl bg-[#0F766E]/10 text-[#0F766E] flex items-center justify-center mb-5">
            <Lock className="w-6 h-6" />
          </div>

          <h1 className="text-2xl font-extrabold text-[#1E293B]">Admin Portal</h1>
          <p className="text-sm text-slate-600 mt-1">
            Protected studio workspace for bookings, staff, pricing, and Google review sync.
          </p>

          {isLiveSupabase ? (
            <form onSubmit={handleSupabaseLogin} className="mt-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Admin Email
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@rebornunisexsalon.in"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF9F6] border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Password
                </label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF9F6] border border-slate-200 text-sm"
                />
              </div>
              {authError && (
                <p className="text-xs font-medium text-rose-700 bg-rose-50 border border-rose-200 rounded-lg px-3 py-2">
                  {authError}
                </p>
              )}
              <button
                type="submit"
                disabled={loadingAuth}
                className="w-full py-3 rounded-xl bg-[#0F766E] text-white text-sm font-semibold cursor-pointer"
              >
                {loadingAuth ? 'Signing In...' : 'Sign In with Supabase'}
              </button>
            </form>
          ) : (
            <form onSubmit={handlePinLogin} className="mt-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Studio Access PIN
                </label>
                <input
                  type="password"
                  inputMode="numeric"
                  required
                  value={pin}
                  onChange={(e) => setPin(e.target.value)}
                  placeholder="Enter 4-digit PIN (Demo: 2468)"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF9F6] border border-slate-200 text-sm tracking-widest tabular-nums"
                />
              </div>

              {authError && (
                <p className="text-xs font-medium text-rose-700 bg-rose-50 border border-rose-200 rounded-lg px-3 py-2">
                  {authError}
                </p>
              )}

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-[#0F766E] hover:bg-[#0D655E] text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                Unlock Admin Dashboard
              </button>

              <p className="text-[11px] text-slate-500 text-center">
                Demo Mode active (Supabase env not configured). Use PIN{' '}
                <strong className="text-[#1E293B]">2468</strong>.
              </p>
            </form>
          )}
        </div>
      </div>
    )
  }

  const TABS: Array<{ id: AdminTab; label: string; icon: React.ReactNode }> = [
    { id: 'overview', label: "Today's Schedule", icon: <CalendarClock className="w-4 h-4" /> },
    { id: 'staff', label: 'Staff Roster', icon: <Users className="w-4 h-4" /> },
    { id: 'catalog', label: 'Services & Offers', icon: <Sparkles className="w-4 h-4" /> },
    { id: 'settings', label: 'Reviews & Slot Blocker', icon: <Settings className="w-4 h-4" /> },
  ]

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200 mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#0F766E] text-white flex items-center justify-center">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-[#1E293B]">Studio Operations</h1>
            <p className="text-xs text-slate-500">
              {isLiveSupabase
                ? 'Connected to live Supabase PostgreSQL'
                : 'Local persistent demo mode (ready for Supabase keys)'}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={logoutAdmin}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-200 hover:border-rose-300 text-xs font-semibold text-slate-700 hover:text-rose-700 self-start sm:self-auto cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
          Lock Admin
        </button>
      </div>

      {/* Sub-navigation Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-3 mb-6">
        {TABS.map((t) => {
          const active = activeTab === t.id
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`shrink-0 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
                active
                  ? 'bg-[#1E293B] text-white'
                  : 'bg-white border border-slate-200 text-slate-600 hover:text-[#1E293B]'
              }`}
            >
              {t.icon}
              {t.label}
            </button>
          )
        })}
      </div>

      {activeTab === 'overview' && <AdminOverviewTab />}
      {activeTab === 'staff' && <AdminStaffTab />}
      {activeTab === 'catalog' && <AdminCatalogTab />}
      {activeTab === 'settings' && <AdminSettingsTab />}
    </div>
  )
}
