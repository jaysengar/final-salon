import React, { useState } from 'react'
import { Edit2, Plus, Trash2, Upload, X } from 'lucide-react'
import { StaffAvatar } from '../StaffAvatar'
import { useSalon } from '../../context/SalonContext'
import { uploadStaffAvatar } from '../../lib/supabase'
import { formatTime12h } from '../../lib/formatters'
import type { StaffMember, WeekdayName } from '../../types'

const WEEKDAYS: WeekdayName[] = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
  'None',
]

const EMPTY_FORM: Omit<StaffMember, 'id'> = {
  name: '',
  role: '',
  specialty: '',
  experience_years: 3,
  avatar_url: '',
  off_day: 'Monday',
  working_start: '10:00',
  working_end: '20:30',
  is_active: true,
}

export function AdminStaffTab() {
  const { staff, addStaff, updateStaff, deleteStaff } = useSalon()
  const [modalOpen, setModalOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState<Omit<StaffMember, 'id'>>(EMPTY_FORM)
  const [uploading, setUploading] = useState(false)

  const openAdd = () => {
    setEditingId(null)
    setForm(EMPTY_FORM)
    setModalOpen(true)
  }

  const openEdit = (member: StaffMember) => {
    setEditingId(member.id)
    setForm({
      name: member.name,
      role: member.role,
      specialty: member.specialty,
      experience_years: member.experience_years,
      avatar_url: member.avatar_url,
      off_day: member.off_day,
      working_start: member.working_start.slice(0, 5),
      working_end: member.working_end.slice(0, 5),
      is_active: member.is_active,
    })
    setModalOpen(true)
  }

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    try {
      const url = await uploadStaffAvatar(file, editingId || 'new-staff')
      setForm((prev) => ({ ...prev, avatar_url: url }))
    } finally {
      setUploading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.name.trim() || !form.role.trim()) return

    if (editingId) {
      await updateStaff(editingId, form)
    } else {
      await addStaff(form)
    }
    setModalOpen(false)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-[#1E293B]">Staff Roster &amp; Availability</h2>
          <p className="text-xs text-slate-500">
            Active team members immediately sync to the customer /team page and online booking
            dropdown.
          </p>
        </div>

        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#0F766E] hover:bg-[#0D655E] text-white text-sm font-semibold cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Add Staff Member
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {staff.map((member) => (
          <div
            key={member.id}
            className={`bg-white border rounded-2xl p-5 flex items-start justify-between gap-4 ${
              member.is_active ? 'border-slate-200' : 'border-slate-200 opacity-65'
            }`}
          >
            <div className="flex items-start gap-4 min-w-0">
              <StaffAvatar
                name={member.name}
                src={member.avatar_url}
                className="w-16 h-16 rounded-xl shrink-0"
              />
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h3 className="text-base font-bold text-[#1E293B] truncate">{member.name}</h3>
                  <span
                    className={`text-[11px] font-semibold px-2 py-0.5 rounded-md ${
                      member.is_active
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-slate-100 text-slate-500'
                    }`}
                  >
                    {member.is_active ? 'Active' : 'Inactive'}
                  </span>
                </div>
                <p className="text-xs font-semibold text-[#0F766E] mt-0.5">
                  {member.role} · {member.experience_years} yrs exp
                </p>
                <p className="text-xs text-slate-600 mt-1 line-clamp-2">{member.specialty}</p>
                <p className="text-[11px] text-slate-500 mt-2 tabular-nums">
                  Hours: {formatTime12h(member.working_start)} – {formatTime12h(member.working_end)}{' '}
                  · Off: {member.off_day}
                </p>
              </div>
            </div>

            <div className="flex flex-col items-end gap-2 shrink-0">
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => openEdit(member)}
                  aria-label={`Edit ${member.name}`}
                  className="p-2 rounded-lg bg-[#FAF9F6] border border-slate-200 text-slate-600 hover:text-[#1E293B] cursor-pointer"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => deleteStaff(member.id)}
                  aria-label={`Delete ${member.name}`}
                  className="p-2 rounded-lg bg-[#FAF9F6] border border-slate-200 text-rose-600 hover:bg-rose-50 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => updateStaff(member.id, { is_active: !member.is_active })}
                className="text-xs font-semibold text-[#0F766E] hover:underline cursor-pointer"
              >
                {member.is_active ? 'Set Inactive' : 'Activate'}
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Add / Edit Staff Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="bg-white rounded-2xl border border-slate-200 max-w-lg w-full p-6 shadow-2xl max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <h3 className="text-lg font-bold text-[#1E293B]">
                {editingId ? 'Edit Staff Member' : 'Add New Staff Member'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-[#1E293B] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              <div className="flex items-center gap-4">
                <StaffAvatar
                  name={form.name || 'New'}
                  src={form.avatar_url}
                  className="w-16 h-16 rounded-xl shrink-0"
                />
                <div className="flex-1">
                  <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#FAF9F6] border border-slate-200 hover:border-[#C59D5F] text-xs font-semibold text-[#1E293B] cursor-pointer">
                    <Upload className="w-3.5 h-3.5 text-[#0F766E]" />
                    {uploading ? 'Uploading...' : 'Upload Profile Photo'}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handlePhotoUpload}
                      className="hidden"
                    />
                  </label>
                  <p className="text-[11px] text-slate-500 mt-1">
                    Uploads to Supabase Storage (`staff-avatars`) or local preview.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Name *</label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="e.g., Rohan Kapoor"
                    className="w-full px-3 py-2 rounded-xl bg-[#FAF9F6] border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Role / Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.role}
                    onChange={(e) => setForm({ ...form, role: e.target.value })}
                    placeholder="e.g., Senior Hair Stylist"
                    className="w-full px-3 py-2 rounded-xl bg-[#FAF9F6] border border-slate-200 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Specialties *
                </label>
                <input
                  type="text"
                  required
                  value={form.specialty}
                  onChange={(e) => setForm({ ...form, specialty: e.target.value })}
                  placeholder="e.g., Balayage, Precision Bobs, Keratin"
                  className="w-full px-3 py-2 rounded-xl bg-[#FAF9F6] border border-slate-200 text-sm"
                />
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Exp (Yrs)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={50}
                    value={form.experience_years}
                    onChange={(e) =>
                      setForm({ ...form, experience_years: Number(e.target.value) || 0 })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-[#FAF9F6] border border-slate-200 text-sm tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Weekly Off
                  </label>
                  <select
                    value={form.off_day}
                    onChange={(e) => setForm({ ...form, off_day: e.target.value as WeekdayName })}
                    className="w-full px-3 py-2 rounded-xl bg-[#FAF9F6] border border-slate-200 text-sm"
                  >
                    {WEEKDAYS.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Starts
                  </label>
                  <input
                    type="time"
                    value={form.working_start}
                    onChange={(e) => setForm({ ...form, working_start: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[#FAF9F6] border border-slate-200 text-sm tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Ends</label>
                  <input
                    type="time"
                    value={form.working_end}
                    onChange={(e) => setForm({ ...form, working_end: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[#FAF9F6] border border-slate-200 text-sm tabular-nums"
                  />
                </div>
              </div>

              <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#1E293B] cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.is_active}
                  onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
                  className="rounded accent-[#0F766E]"
                />
                Visible &amp; bookable on customer pages
              </label>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#0F766E] text-white text-sm font-semibold cursor-pointer"
                >
                  {editingId ? 'Update Staff' : 'Add Staff'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
