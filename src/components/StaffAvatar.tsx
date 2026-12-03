import { useState } from 'react'

interface StaffAvatarProps {
  name: string
  src?: string
  className?: string
}

export function StaffAvatar({ name, src, className = 'w-16 h-16' }: StaffAvatarProps) {
  const [errored, setErrored] = useState(false)

  const initials = name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('')

  if (!src || errored) {
    return (
      <div
        className={`${className} rounded-xl bg-[#FAF9F6] border border-[#C59D5F]/30 flex items-center justify-center font-display font-bold text-[#1E293B] select-none`}
        aria-label={name}
      >
        {initials || 'AA'}
      </div>
    )
  }

  return (
    <img
      src={src}
      alt={name}
      onError={() => setErrored(true)}
      className={`${className} object-cover object-top bg-[#FAF9F6]`}
      loading="lazy"
    />
  )
}
