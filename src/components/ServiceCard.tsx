import { ArrowRight, Check } from 'lucide-react'
import { formatDuration, formatServicePrice } from '../lib/formatters'
import type { Service } from '../types'

export function getServiceImage(service: Service): string {
  if (service.image_url) return service.image_url

  switch (service.category) {
    case 'Cuts & Styling':
      return service.subcategory === 'Men'
        ? '/services/04_Haircut_Styling.jpg.jpeg'
        : '/services/22_Hairstyle.jpg.jpeg'
    case 'Hair Colour':
      return '/services/06_Hair_Colour.jpg.jpeg'
    case 'Hair Treatments & Spa':
      return '/services/08_Hair_Treatment_Spa.jpg.jpeg'
    case 'Facials & Skin Care':
      return '/services/10_Facial_Skin.jpg.jpeg'
    case 'Threading & Waxing':
      return '/services/12_Threading_Waxing.jpg.jpeg'
    case 'Manicure & Pedicure':
    case 'Nail Extensions & Nail Art':
      return '/services/14_Hands_Feet_Nails.jpg.jpeg'
    case 'Makeup & Hairstyling': {
      const lower = service.name.toLowerCase()
      if (lower.includes('groom')) return '/services/file_000000000d0c81f4aa5a799c5f83dea9.png'
      if (lower.includes('bridal hairstyling')) return '/services/22_Hairstyle.jpg.jpeg'
      if (lower.includes('hd bridal') || lower.includes('saree'))
        return '/services/16_Makeup_Bridal.jpg.jpeg'
      return '/services/file_00000000cebc81f4bfaf68e3b9754b2f.png'
    }
    case 'Groom Services & Packages':
      return '/services/file_000000000d0c81f4aa5a799c5f83dea9.png'
    case 'Bridal Services & Packages': {
      const lower = service.name.toLowerCase()
      if (lower.includes('nail')) return '/services/14_Hands_Feet_Nails.jpg.jpeg'
      if (lower.includes('wax')) return '/services/12_Threading_Waxing.jpg.jpeg'
      return '/services/file_00000000be9882108a911ac381ab0026.png'
    }
    case 'Mehndi':
      return '/services/18_Mehndi_Tattoo.jpg.jpeg'
    case 'Tattoos':
      return '/services/file_00000000ffe48210a9a645d89cf802b1.png'
    default:
      return '/services/04_Haircut_Styling.jpg.jpeg'
  }
}

interface ServiceCardProps {
  service: Service
  isSelected?: boolean
  actionLabel: string
  selectedLabel?: string
  onAction: (service: Service) => void
  surface?: 'alabaster' | 'white'
}

export function ServiceCard({
  service,
  isSelected = false,
  actionLabel,
  selectedLabel = 'Added to Booking',
  onAction,
  surface = 'white',
}: ServiceCardProps) {
  const imageSrc = getServiceImage(service)
  const subtitle = service.subcategory
    ? `${service.subcategory} · ${formatDuration(service.duration_mins)}`
    : `${service.category} · ${formatDuration(service.duration_mins)}`

  return (
    <article
      className={`rounded-xl overflow-hidden flex flex-col justify-between transition-all ${
        surface === 'alabaster' ? 'bg-[#FAF9F6]' : 'bg-white'
      } ${
        isSelected
          ? 'border-2 border-[#0F766E] shadow-md shadow-[#0F766E]/10'
          : 'border border-slate-200/80 hover:border-[#C59D5F]/60'
      }`}
    >
      <div>
        <div className="aspect-[4/3] overflow-hidden bg-slate-100">
          <img
            src={imageSrc}
            alt={service.name}
            className="w-full h-full object-cover object-top"
            loading="lazy"
          />
        </div>

        <div className="p-5">
          <div className="flex items-start justify-between gap-2">
            <h3 className="text-lg font-bold text-[#1E293B] leading-snug">{service.name}</h3>
            <span className="text-xs font-semibold text-[#0F766E] bg-[#0F766E]/10 px-2.5 py-0.5 rounded-md tabular-nums shrink-0 mt-0.5">
              {formatServicePrice(service)}
            </span>
          </div>

          <p className="text-sm font-medium text-[#C59D5F] mt-0.5">{subtitle}</p>

          <p className="text-xs text-slate-600 mt-2.5 leading-relaxed line-clamp-2">
            {service.description}
          </p>
        </div>
      </div>

      <div className="px-5 pb-5">
        <button
          type="button"
          onClick={() => onAction(service)}
          className={`w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border text-sm font-semibold transition-colors cursor-pointer ${
            isSelected
              ? 'bg-[#0F766E] border-[#0F766E] text-white'
              : 'bg-white hover:bg-[#0F766E] text-[#1E293B] hover:text-white border-slate-200 hover:border-[#0F766E]'
          }`}
        >
          {isSelected ? (
            <>
              <span>{selectedLabel}</span>
              <Check className="w-3.5 h-3.5" />
            </>
          ) : (
            <>
              <span>{actionLabel}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </>
          )}
        </button>
      </div>
    </article>
  )
}
