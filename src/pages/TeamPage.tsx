import { useNavigate } from 'react-router-dom'
import { ArrowRight, Award, CalendarOff, Clock } from 'lucide-react'
import { StaffAvatar } from '../components/StaffAvatar'
import { useSalon } from '../context/SalonContext'
import { formatTime12h } from '../lib/formatters'

const ALL_DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']

export function TeamPage() {
  const { staff, setDraftStaff } = useSalon()
  const navigate = useNavigate()

  const activeStaff = staff.filter((s) => s.is_active)

  const handleBookWith = (staffId: string) => {
    setDraftStaff(staffId)
    navigate('/book')
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16">
      <div className="max-w-2xl mb-10">
        <h1 className="text-3xl md:text-4xl font-extrabold text-[#1E293B]">
          Our Stylists &amp; Specialists
        </h1>
        <p className="mt-2 text-slate-600">
          Every member of our team brings specialist training in precision cutting, dermal care, or
          bespoke grooming. Select your preferred artist to view their live availability.
        </p>
      </div>

      {activeStaff.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center">
          <p className="text-lg font-bold text-[#1E293B]">Team roster is being updated</p>
          <p className="text-sm text-slate-600 mt-1">
            You can still book with “Any Available Stylist” on our booking page.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {activeStaff.map((member) => {
            const workingDays = ALL_DAYS.filter((d) => d !== member.off_day)
            const workingRange = `${formatTime12h(member.working_start)} – ${formatTime12h(
              member.working_end
            )}`

            return (
              <article
                key={member.id}
                className="bg-white border border-slate-200/90 rounded-2xl overflow-hidden flex flex-col sm:flex-row transition-all hover:border-[#C59D5F]/70"
              >
                <div className="sm:w-52 aspect-[4/3] sm:aspect-auto shrink-0 bg-[#FAF9F6]">
                  <StaffAvatar
                    name={member.name}
                    src={member.avatar_url}
                    className="w-full h-full"
                  />
                </div>

                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h2 className="text-xl font-bold text-[#1E293B]">{member.name}</h2>
                      <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-md bg-[#FAF9F6] border border-[#C59D5F]/40 text-[#1E293B] tabular-nums">
                        <Award className="w-3.5 h-3.5 text-[#C59D5F]" />
                        {member.experience_years} yrs exp
                      </span>
                    </div>

                    <p className="text-sm font-semibold text-[#0F766E] mt-1">{member.role}</p>
                    <p className="text-sm text-slate-600 mt-3 leading-relaxed">
                      <strong className="text-[#1E293B] font-medium">Specialization:</strong>{' '}
                      {member.specialty}
                    </p>

                    <div className="mt-4 space-y-1.5 text-xs text-slate-600">
                      <div className="flex items-center gap-2">
                        <Clock className="w-3.5 h-3.5 text-[#C59D5F] shrink-0" />
                        <span className="tabular-nums">
                          {workingDays.length === 7
                            ? 'All 7 Days'
                            : `${workingDays.map((d) => d.slice(0, 3)).join(', ')}`}{' '}
                          · {workingRange}
                        </span>
                      </div>
                      {member.off_day !== 'None' && (
                        <div className="flex items-center gap-2 text-slate-500">
                          <CalendarOff className="w-3.5 h-3.5 shrink-0" />
                          <span>Weekly off: {member.off_day}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="mt-6 pt-4 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => handleBookWith(member.id)}
                      className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#0F766E] hover:bg-[#0D655E] text-white text-sm font-semibold transition-colors cursor-pointer"
                    >
                      Book Appointment with {member.name}
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      )}
    </div>
  )
}
