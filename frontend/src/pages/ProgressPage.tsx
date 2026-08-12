import { useState, useEffect } from 'react'
import { dashboardService } from '../services/apiServices'
import type { DashboardStats } from '../types'

export default function ProgressPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    dashboardService.getStats().then(s => {
      setStats(s)
      setLoading(false)
    })
  }, [])

  if (loading) {
    return (
      <div className="space-y-5 animate-pulse max-w-5xl">
        <div className="skeleton h-32 rounded-2xl" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="skeleton h-64 rounded-2xl" />
          <div className="skeleton h-64 rounded-2xl" />
        </div>
      </div>
    )
  }

  const totalNotes = stats?.total_notes ?? 0
  const notUnderstood = stats?.notes_not_understood ?? 0
  const understood = Math.max(0, totalNotes - notUnderstood)
  const rate = totalNotes > 0 ? Math.round((understood / totalNotes) * 100) : 0

  /* Weekly study hours simulation */
  const weeklyData = totalNotes > 0 ? [
    { day: 'Sen', hours: 2.5 },
    { day: 'Sel', hours: 4.0 },
    { day: 'Rab', hours: 3.2 },
    { day: 'Kam', hours: 5.5 },
    { day: 'Jum', hours: 4.8 },
    { day: 'Sab', hours: 8.0 },
    { day: 'Min', hours: 6.5 },
  ] : [
    { day: 'Sen', hours: 0 },
    { day: 'Sel', hours: 0 },
    { day: 'Rab', hours: 0 },
    { day: 'Kam', hours: 0 },
    { day: 'Jum', hours: 0 },
    { day: 'Sab', hours: 0 },
    { day: 'Min', hours: 0 },
  ]
  const totalWeeklyHours = totalNotes > 0 ? 33.5 : 0
  const maxHours = 10

  /* Calendar days generator for current month */
  const today = new Date()
  const daysInMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate()
  const monthName = today.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })

  return (
    <div className="animate-fade-in max-w-5xl space-y-6">
      {/* Header */}
      <div className="page-header">
        <div>
          <h2 className="page-title">Statistik & Progress Belajar</h2>
          <p className="text-slate-400 text-sm mt-0.5">
            Pantau aktivitas dan tingkat pemahaman belajarmu
          </p>
        </div>
      </div>

      {/* Main Hero Card */}
      <div className="card bg-gradient-to-br from-navy-900 via-navy-800 to-blue-900 text-white p-4 sm:p-6 lg:p-8 relative overflow-hidden">
        <div className="absolute -top-10 -right-10 w-48 h-48 bg-white/5 rounded-full" />
        <div className="absolute bottom-0 right-32 w-32 h-32 bg-white/5 rounded-full" />

        <div className="relative z-10 flex flex-col sm:flex-row items-center justify-between gap-4 sm:gap-6">
          <div className="space-y-2 text-center sm:text-left">
            <span className="inline-block bg-white/15 text-blue-200 text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">
              Tingkat Pemahaman
            </span>
            <h3 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-white">
              {rate}% Paham
            </h3>
            <p className="text-blue-100 text-xs sm:text-sm max-w-md leading-relaxed">
              Dari total {totalNotes} catatan, kamu telah menguasai {understood} materi. Pertahankan konsistensimu! 💪
            </p>
          </div>

          {/* Circle Gauge */}
          <div className="relative flex items-center justify-center w-24 h-24 sm:w-32 sm:h-32 rounded-full border-4 border-white/20 bg-white/10 backdrop-blur-sm text-white font-extrabold text-2xl sm:text-3xl shrink-0 shadow-float">
            {rate}%
          </div>
        </div>

        {/* Progress Bar */}
        <div className="w-full bg-white/10 h-2.5 sm:h-3 rounded-full overflow-hidden mt-5 sm:mt-6 relative z-10">
          <div className="bg-gradient-to-r from-blue-400 to-emerald-400 h-full transition-all duration-700 rounded-full"
            style={{ width: `${rate}%` }} />
        </div>
      </div>

      {/* Grid: Kalender & Statistik Waktu */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Kalender Belajar */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-navy-900 text-base">📅 Kalender Belajar</h3>
            <span className="text-xs font-semibold text-navy-600 bg-blue-50 px-3 py-1 rounded-full">
              {monthName}
            </span>
          </div>
          <div className="grid grid-cols-7 gap-0.5 sm:gap-1 text-center text-xs font-semibold text-slate-400 mb-2">
            <span>Sen</span><span>Sel</span><span>Rab</span><span>Kam</span><span>Jum</span><span>Sab</span><span>Min</span>
          </div>
          <div className="grid grid-cols-7 gap-0.5 sm:gap-1 text-center text-xs sm:text-sm font-medium">
            {[...Array(daysInMonth)].map((_, i) => {
              const day = i + 1
              const isToday = day === today.getDate()
              const isStreak = day <= today.getDate() && day > today.getDate() - (stats?.streak_days ?? 3)
              return (
                <div key={day}
                  className={`h-7 sm:h-9 rounded-lg sm:rounded-xl flex items-center justify-center transition-all text-xs sm:text-sm ${
                    isToday
                      ? 'bg-navy-700 text-white font-bold shadow-md'
                      : isStreak
                      ? 'bg-blue-100 text-navy-800 font-semibold'
                      : 'text-slate-600 hover:bg-blue-50'
                  }`}>
                  {day}
                </div>
              )
            })}
          </div>
          <div className="flex items-center gap-4 mt-4 pt-3 border-t border-blue-50 text-xs text-slate-500">
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-navy-700" />
              <span>Hari ini</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-blue-100" />
              <span>Ada aktivitas belajar</span>
            </div>
          </div>
        </div>

        {/* Statistik Belajar Mingguan Chart */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-bold text-navy-900 text-base">📊 Statistik Belajar</h3>
              <p className="text-xs text-slate-400">Waktu Belajar Mingguan</p>
            </div>
            <span className="text-xs font-bold text-navy-700 bg-blue-50 px-3 py-1 rounded-full">
              Total: {totalWeeklyHours} Jam
            </span>
          </div>

          <div className="h-36 sm:h-44 flex items-end justify-between gap-1 sm:gap-2 pt-4 sm:pt-6 pb-2 px-1 sm:px-2">
            {weeklyData.map(item => {
              const heightPct = Math.round((item.hours / maxHours) * 100)
              return (
                <div key={item.day} className="flex-1 flex flex-col items-center gap-1 sm:gap-2 h-full justify-end group">
                  {/* Always show on mobile, hover-only on desktop */}
                  <span className="text-[10px] sm:text-[11px] font-bold text-navy-700 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                    {item.hours > 0 ? `${item.hours}h` : ''}
                  </span>
                  <div className="w-full bg-blue-50 rounded-t-lg sm:rounded-t-xl overflow-hidden flex items-end h-full">
                    <div
                      className="w-full bg-gradient-to-t from-navy-700 to-blue-500 rounded-t-lg sm:rounded-t-xl transition-all duration-500"
                      style={{ height: `${heightPct || 1}%` }}
                    />
                  </div>
                  <span className="text-[10px] sm:text-xs font-semibold text-slate-500">{item.day}</span>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {/* Rincian Metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        <div className="card text-center p-3 sm:p-5">
          <p className="text-2xl sm:text-3xl font-extrabold text-navy-900 mb-1">{stats?.total_notes ?? 0}</p>
          <p className="text-xs font-semibold text-slate-500">Total Catatan</p>
        </div>
        <div className="card text-center p-3 sm:p-5">
          <p className="text-2xl sm:text-3xl font-extrabold text-purple-600 mb-1">{stats?.total_subjects ?? 0}</p>
          <p className="text-xs font-semibold text-slate-500">Mata Pelajaran</p>
        </div>
        <div className="card text-center p-3 sm:p-5">
          <p className="text-2xl sm:text-3xl font-extrabold text-emerald-600 mb-1">{stats?.total_flashcards ?? 0}</p>
          <p className="text-xs font-semibold text-slate-500">Total Flashcard</p>
        </div>
        <div className="card text-center p-3 sm:p-5">
          <p className="text-2xl sm:text-3xl font-extrabold text-rose-500 mb-1">{stats?.streak_days ?? 0}</p>
          <p className="text-xs font-semibold text-slate-500">Hari Streak 🔥</p>
        </div>
      </div>
    </div>
  )
}
