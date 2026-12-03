import React, { useState } from 'react'
import { Edit2, Plus, Tag, Trash2, X } from 'lucide-react'
import { useSalon } from '../../context/SalonContext'
import { REBORN_CATEGORIES } from '../../data/rebornServices'
import { formatDateReadable, formatDuration, formatINR, formatServicePrice } from '../../lib/formatters'
import type { Offer, PriceQualifier, Service, ServiceCategory } from '../../types'

const CATEGORIES: ServiceCategory[] = REBORN_CATEGORIES

export function AdminCatalogTab() {
  const {
    services,
    offers,
    addService,
    updateService,
    deleteService,
    addOffer,
    updateOffer,
    deleteOffer,
  } = useSalon()

  // Service modal state
  const [srvModal, setSrvModal] = useState(false)
  const [editSrvId, setEditSrvId] = useState<string | null>(null)
  const [srvForm, setSrvForm] = useState<Omit<Service, 'id'>>({
    name: '',
    category: 'Cuts & Styling',
    subcategory: '',
    price_inr: 400,
    price_qualifier: 'fixed',
    duration_mins: 45,
    description: '',
    is_trending: false,
    is_active: true,
  })

  // Offer modal state
  const [offModal, setOffModal] = useState(false)
  const [editOffId, setEditOffId] = useState<string | null>(null)
  const [offForm, setOffForm] = useState<Omit<Offer, 'id'>>({
    title: '',
    description: '',
    original_price: 2500,
    discount_price: 1999,
    service_ids: [],
    valid_till: '2027-04-30',
    tag: 'Seasonal Offer',
    is_active: true,
  })

  const openAddService = () => {
    setEditSrvId(null)
    setSrvForm({
      name: '',
      category: 'Cuts & Styling',
      subcategory: '',
      price_inr: 400,
      price_qualifier: 'fixed',
      duration_mins: 45,
      description: '',
      is_trending: false,
      is_active: true,
    })
    setSrvModal(true)
  }

  const openEditService = (s: Service) => {
    setEditSrvId(s.id)
    setSrvForm({
      name: s.name,
      category: s.category,
      subcategory: s.subcategory || '',
      price_inr: s.price_inr,
      price_qualifier: s.price_qualifier || 'fixed',
      unit_label: s.unit_label || '',
      duration_mins: s.duration_mins,
      description: s.description,
      is_trending: Boolean(s.is_trending),
      is_active: s.is_active,
    })
    setSrvModal(true)
  }

  const handleSaveService = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!srvForm.name.trim()) return
    if (editSrvId) await updateService(editSrvId, srvForm)
    else await addService(srvForm)
    setSrvModal(false)
  }

  const openAddOffer = () => {
    setEditOffId(null)
    setOffForm({
      title: '',
      description: '',
      original_price: 3000,
      discount_price: 2299,
      service_ids: [],
      valid_till: '2027-04-30',
      tag: 'Seasonal Offer',
      is_active: true,
    })
    setOffModal(true)
  }

  const openEditOffer = (o: Offer) => {
    setEditOffId(o.id)
    setOffForm({
      title: o.title,
      description: o.description,
      original_price: o.original_price,
      discount_price: o.discount_price,
      service_ids: o.service_ids,
      valid_till: o.valid_till,
      tag: o.tag,
      is_active: o.is_active,
    })
    setOffModal(true)
  }

  const handleSaveOffer = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!offForm.title.trim()) return
    if (editOffId) await updateOffer(editOffId, offForm)
    else await addOffer(offForm)
    setOffModal(false)
  }

  return (
    <div className="space-y-10">
      {/* Services Management */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-[#1E293B]">Services &amp; INR Pricing</h2>
            <p className="text-xs text-slate-500">
              Updates reflect live on /services and the customer booking engine.
            </p>
          </div>
          <button
            type="button"
            onClick={openAddService}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0F766E] text-white text-sm font-semibold cursor-pointer self-start"
          >
            <Plus className="w-4 h-4" />
            Add Service
          </button>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
          <div className="divide-y divide-slate-100">
            {services.map((srv) => (
              <div
                key={srv.id}
                className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-bold text-[#1E293B]">{srv.name}</span>
                    <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-[#FAF9F6] border border-slate-200 text-slate-600">
                      {srv.category}
                    </span>
                    {!srv.is_active && (
                      <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-500">
                        Hidden
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500 mt-1 tabular-nums">
                    {formatServicePrice(srv)} · {formatDuration(srv.duration_mins)}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => updateService(srv.id, { is_active: !srv.is_active })}
                    className="text-xs font-semibold text-[#0F766E] px-2.5 py-1.5 rounded-lg hover:bg-[#0F766E]/10 cursor-pointer"
                  >
                    {srv.is_active ? 'Disable' : 'Enable'}
                  </button>
                  <button
                    type="button"
                    onClick={() => openEditService(srv)}
                    aria-label={`Edit ${srv.name}`}
                    className="p-2 rounded-lg bg-[#FAF9F6] border border-slate-200 text-slate-600 cursor-pointer"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteService(srv.id)}
                    aria-label={`Delete ${srv.name}`}
                    className="p-2 rounded-lg bg-[#FAF9F6] border border-slate-200 text-rose-600 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Offers Management */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-[#1E293B]">Combo Packages &amp; Offers</h2>
            <p className="text-xs text-slate-500">
              Toggle seasonal bundles shown on /offers and the home banner.
            </p>
          </div>
          <button
            type="button"
            onClick={openAddOffer}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#C59D5F] text-white text-sm font-semibold cursor-pointer self-start"
          >
            <Tag className="w-4 h-4" />
            Add Combo Offer
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {offers.map((offer) => (
            <div
              key={offer.id}
              className={`bg-white border border-slate-200 rounded-2xl p-5 flex flex-col justify-between ${
                !offer.is_active ? 'opacity-60' : ''
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-[#C59D5F]/15 text-[#8A672F]">
                    {offer.tag}
                  </span>
                  <span className="text-xs text-slate-500 tabular-nums">
                    Valid till {formatDateReadable(offer.valid_till)}
                  </span>
                </div>
                <h3 className="mt-2.5 text-base font-bold text-[#1E293B]">{offer.title}</h3>
                <p className="mt-1 text-xs text-slate-600">{offer.description}</p>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                <div className="flex items-baseline gap-2 tabular-nums">
                  <span className="text-base font-extrabold text-[#1E293B]">
                    {formatINR(offer.discount_price)}
                  </span>
                  <span className="text-xs text-slate-400 line-through">
                    {formatINR(offer.original_price)}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => updateOffer(offer.id, { is_active: !offer.is_active })}
                    className="text-xs font-semibold text-[#0F766E] cursor-pointer"
                  >
                    {offer.is_active ? 'Active' : 'Paused'}
                  </button>
                  <button
                    type="button"
                    onClick={() => openEditOffer(offer)}
                    aria-label={`Edit ${offer.title}`}
                    className="p-1.5 rounded-lg bg-[#FAF9F6] border border-slate-200 text-slate-600 cursor-pointer"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteOffer(offer.id)}
                    aria-label={`Delete ${offer.title}`}
                    className="p-1.5 rounded-lg bg-[#FAF9F6] border border-slate-200 text-rose-600 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Service Modal */}
      {srvModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setSrvModal(false)}
        >
          <div
            className="bg-white rounded-2xl border border-slate-200 max-w-md w-full p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-lg font-bold text-[#1E293B]">
                {editSrvId ? 'Edit Service' : 'Add Service'}
              </h3>
              <button
                type="button"
                onClick={() => setSrvModal(false)}
                className="p-1 text-slate-400 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveService} className="mt-4 space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Service Name *
                </label>
                <input
                  type="text"
                  required
                  value={srvForm.name}
                  onChange={(e) => setSrvForm({ ...srvForm, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#FAF9F6] border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Category</label>
                <select
                  value={srvForm.category}
                  onChange={(e) =>
                    setSrvForm({ ...srvForm, category: e.target.value as ServiceCategory })
                  }
                  className="w-full px-3 py-2 rounded-xl bg-[#FAF9F6] border border-slate-200 text-sm"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Price (₹ INR)
                  </label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={srvForm.price_inr}
                    onChange={(e) => setSrvForm({ ...srvForm, price_inr: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl bg-[#FAF9F6] border border-slate-200 text-sm tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Pricing Type
                  </label>
                  <select
                    value={srvForm.price_qualifier || 'fixed'}
                    onChange={(e) =>
                      setSrvForm({ ...srvForm, price_qualifier: e.target.value as PriceQualifier })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-[#FAF9F6] border border-slate-200 text-sm"
                  >
                    <option value="fixed">Fixed</option>
                    <option value="from">From (Starting)</option>
                    <option value="up_to">Up To</option>
                    <option value="custom_quote">Custom Quote</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Duration (mins)
                  </label>
                  <input
                    type="number"
                    min={15}
                    step={5}
                    required
                    value={srvForm.duration_mins}
                    onChange={(e) =>
                      setSrvForm({ ...srvForm, duration_mins: Number(e.target.value) })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-[#FAF9F6] border border-slate-200 text-sm tabular-nums"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={srvForm.description}
                  onChange={(e) => setSrvForm({ ...srvForm, description: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#FAF9F6] border border-slate-200 text-sm"
                />
              </div>
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#1E293B] cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(srvForm.is_trending)}
                  onChange={(e) => setSrvForm({ ...srvForm, is_trending: e.target.checked })}
                  className="accent-[#0F766E]"
                />
                Feature in Trending Services on Home Page
              </label>
              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setSrvModal(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#0F766E] text-white text-sm font-semibold cursor-pointer"
                >
                  Save Service
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Offer Modal */}
      {offModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setOffModal(false)}
        >
          <div
            className="bg-white rounded-2xl border border-slate-200 max-w-md w-full p-6 shadow-2xl max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-lg font-bold text-[#1E293B]">
                {editOffId ? 'Edit Offer' : 'Create Combo Offer'}
              </h3>
              <button
                type="button"
                onClick={() => setOffModal(false)}
                className="p-1 text-slate-400 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveOffer} className="mt-4 space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Title *</label>
                <input
                  type="text"
                  required
                  value={offForm.title}
                  onChange={(e) => setOffForm({ ...offForm, title: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#FAF9F6] border border-slate-200 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Original (₹)
                  </label>
                  <input
                    type="number"
                    required
                    value={offForm.original_price}
                    onChange={(e) =>
                      setOffForm({ ...offForm, original_price: Number(e.target.value) })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-[#FAF9F6] border border-slate-200 text-sm tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Offer Price (₹)
                  </label>
                  <input
                    type="number"
                    required
                    value={offForm.discount_price}
                    onChange={(e) =>
                      setOffForm({ ...offForm, discount_price: Number(e.target.value) })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-[#FAF9F6] border border-slate-200 text-sm tabular-nums"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Tag</label>
                  <input
                    type="text"
                    value={offForm.tag}
                    onChange={(e) => setOffForm({ ...offForm, tag: e.target.value })}
                    placeholder="Save ₹500"
                    className="w-full px-3 py-2 rounded-xl bg-[#FAF9F6] border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Valid Till
                  </label>
                  <input
                    type="date"
                    value={offForm.valid_till}
                    onChange={(e) => setOffForm({ ...offForm, valid_till: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[#FAF9F6] border border-slate-200 text-sm tabular-nums"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={offForm.description}
                  onChange={(e) => setOffForm({ ...offForm, description: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#FAF9F6] border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Included Services
                </label>
                <div className="max-h-32 overflow-y-auto space-y-1 border border-slate-200 rounded-xl p-2 bg-[#FAF9F6]">
                  {services.map((s) => {
                    const checked = offForm.service_ids.includes(s.id)
                    return (
                      <label
                        key={s.id}
                        className="flex items-center gap-2 text-xs text-[#1E293B] cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() =>
                            setOffForm({
                              ...offForm,
                              service_ids: checked
                                ? offForm.service_ids.filter((id) => id !== s.id)
                                : [...offForm.service_ids, s.id],
                            })
                          }
                          className="accent-[#0F766E]"
                        />
                        {s.name}
                      </label>
                    )
                  })}
                </div>
              </div>
              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setOffModal(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#0F766E] text-white text-sm font-semibold cursor-pointer"
                >
                  Save Offer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
