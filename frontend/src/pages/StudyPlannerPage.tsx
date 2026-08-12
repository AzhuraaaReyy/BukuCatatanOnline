import { useState, useEffect } from 'react'
import { studyPlannerService, subjectService } from '../services/apiServices'
import type { StudySession, Subject, SessionStatus } from '../types'

/* ─── Helpers ─────────────────────────────────────────── */
const DAYS_ID = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab']
const MONTHS_ID = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des']
const DURATIONS = [15, 30, 45, 60, 90, 120]

function formatDate(d: Date) {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const dd = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${dd}`
}

function getWeekDays(anchor: Date): Date[] {
  const d = new Date(anchor)
  const day = d.getDay()
  d.setDate(d.getDate() - day)
  return Array.from({ length: 7 }, (_, i) => {
    const dt = new Date(d)
    dt.setDate(d.getDate() + i)
    return dt
  })
}

const STATUS_CFG: Record<SessionStatus, { label: string; bg: string; text: string; dot: string }> = {
  planned:   { label: 'Direncanakan', bg: 'bg-blue-100',   text: 'text-blue-700',  dot: 'bg-blue-400' },
  completed: { label: 'Selesai',      bg: 'bg-emerald-100', text: 'text-emerald-700', dot: 'bg-emerald-500' },
  missed:    { label: 'Terlewat',     bg: 'bg-red-100',    text: 'text-red-600',   dot: 'bg-red-400' },
}

const SUBJECT_COLORS = [
  'bg-blue-500', 'bg-purple-500', 'bg-emerald-500',
  'bg-amber-500', 'bg-rose-500', 'bg-cyan-500', 'bg-indigo-500',
]

/* ─── Session Form ─────────────────────────────────────── */
const EMPTY_FORM = {
  title: '', subject_id: '', date: formatDate(new Date()),
  start_time: '09:00', duration_minutes: 60,
  status: 'planned' as SessionStatus, notes: '',
}

function SessionModal({ open, onClose, onSaved, subjects, initialDate }: {
  open: boolean; onClose: () => void; onSaved: (s: StudySession) => void
  subjects: Subject[]; initialDate: string
}) {
  const [form, setForm] = useState({ ...EMPTY_FORM, date: initialDate })
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (open) setForm({ ...EMPTY_FORM, date: initialDate })
  }, [open, initialDate])

  if (!open) return null

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.title.trim()) return
    setSaving(true)
    try {
      const saved = await studyPlannerService.createSession({
        title: form.title.trim(),
        subject_id: form.subject_id ? Number(form.subject_id) : undefined,
        date: form.date,
        start_time: form.start_time,
        duration_minutes: Number(form.duration_minutes),
        status: form.status,
        notes: form.notes || undefined,
      })
      onSaved(saved)
      onClose()
    } finally { setSaving(false) }
  }

  return (
    <div className="fixed inset-0 z-50 bg-navy-950/70 backdrop-blur-sm flex items-end sm:items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-md shadow-float animate-fade-in">
        <div className="flex items-center justify-between p-5 border-b border-blue-50">
          <h3 className="font-bold text-navy-900">✏️ Buat Sesi Belajar</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 text-xl font-bold">×</button>
        </div>
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div>
            <label className="text-xs font-semibold text-slate-600 mb-1 block">Judul Sesi *</label>
            <input type="text" required value={form.title}
              onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
              className="input-field" placeholder="Cth: Belajar Algoritma, Review IPA..." />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-slate-600 mb-1 block">Tanggal</label>
              <input type="date" value={form.date}
                onChange={e => setForm(f => ({ ...f, date: e.target.value }))}
                className="input-field" />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-600 mb-1 block">Jam Mulai</label>
              <input type="time" value={form.start_time}
                onChange={e => setForm(f => ({ ...f, start_time: e.target.value }))}
                className="input-field" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-slate-600 mb-1 block">Durasi (menit)</label>
              <select value={form.duration_minutes}
                onChange={e => setForm(f => ({ ...f, duration_minutes: Number(e.target.value) }))}
                className="input-field">
                {DURATIONS.map(d => <option key={d} value={d}>{d} menit</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-600 mb-1 block">Mata Pelajaran</label>
              <select value={form.subject_id}
                onChange={e => setForm(f => ({ ...f, subject_id: e.target.value }))}
                className="input-field">
                <option value="">— Tidak ada —</option>
                {subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-600 mb-1 block">Catatan Tambahan</label>
            <textarea value={form.notes}
              onChange={e => setForm(f => ({ ...f, notes: e.target.value }))}
              className="input-field resize-none min-h-[70px]" placeholder="Target atau materi yang akan dipelajari..." />
          </div>
          <div className="flex gap-3 pt-1">
            <button type="button" onClick={onClose} className="btn-secondary flex-1 text-sm">Batal</button>
            <button type="submit" disabled={saving} className="btn-primary flex-1 text-sm">
              {saving ? 'Menyimpan...' : '✓ Simpan Sesi'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

/* ─── Main Page ────────────────────────────────────────── */
export default function StudyPlannerPage() {
  const [sessions, setSessions] = useState<StudySession[]>([])
  const [subjects, setSubjects] = useState<Subject[]>([])
  const [loading, setLoading] = useState(true)
  const [weekAnchor, setWeekAnchor] = useState(new Date())
  const [selectedDate, setSelectedDate] = useState(formatDate(new Date()))
  const [showModal, setShowModal] = useState(false)

  useEffect(() => {
    Promise.all([studyPlannerService.getSessions(), subjectService.getAll()])
      .then(([sess, subs]) => { setSessions(sess); setSubjects(subs); setLoading(false) })
  }, [])

  const weekDays = getWeekDays(weekAnchor)
  const todayStr = formatDate(new Date())

  const sessionsByDate = (date: string) => sessions.filter(s => s.date === date)
  const selectedSessions = sessionsByDate(selectedDate)

  const handleStatusToggle = async (session: StudySession) => {
    const nextStatus: Record<SessionStatus, SessionStatus> = {
      planned: 'completed', completed: 'missed', missed: 'planned'
    }
    const updated = await studyPlannerService.updateSession(session.id, { status: nextStatus[session.status] })
    setSessions(prev => prev.map(s => s.id === session.id ? { ...s, ...updated } : s))
  }

  const handleDelete = async (id: number) => {
    if (!confirm('Hapus sesi belajar ini?')) return
    await studyPlannerService.deleteSession(id)
    setSessions(prev => prev.filter(s => s.id !== id))
  }

  const totalToday = sessionsByDate(todayStr).length
  const completedToday = sessionsByDate(todayStr).filter(s => s.status === 'completed').length

  return (
    <div className="page-container max-w-5xl mx-auto">
      {/* Page Header */}
      <div className="page-header">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div>
            <h1 className="page-title flex items-center gap-2">📅 Study Planner</h1>
            <p className="page-subtitle">Rencanakan dan lacak sesi belajarmu setiap hari.</p>
          </div>
          <button onClick={() => setShowModal(true)} className="btn-primary flex items-center gap-2">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
            </svg>
            Buat Sesi
          </button>
        </div>
      </div>

      {/* Today Stats */}
      <div className="grid grid-cols-3 gap-3 mb-6">
        {[
          { label: 'Sesi Hari Ini', value: totalToday, icon: '📚', color: 'text-navy-900' },
          { label: 'Selesai', value: completedToday, icon: '✅', color: 'text-emerald-600' },
          { label: 'Total Minggu Ini', value: weekDays.reduce((acc, d) => acc + sessionsByDate(formatDate(d)).length, 0), icon: '📊', color: 'text-purple-600' },
        ].map(stat => (
          <div key={stat.label} className="card p-3 sm:p-4 text-center">
            <div className="text-2xl mb-1">{stat.icon}</div>
            <p className={`text-xl sm:text-2xl font-bold ${stat.color}`}>{stat.value}</p>
            <p className="text-[11px] text-slate-500 leading-tight">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Weekly Calendar */}
      <div className="card p-4 mb-6">
        <div className="flex items-center justify-between mb-4">
          <button onClick={() => setWeekAnchor(d => { const nd = new Date(d); nd.setDate(nd.getDate() - 7); return nd })}
            className="btn-secondary text-sm px-3 py-1.5">‹ Sebelumnya</button>
          <h3 className="font-bold text-navy-900 text-sm">
            {MONTHS_ID[weekDays[0].getMonth()]} {weekDays[0].getDate()} – {MONTHS_ID[weekDays[6].getMonth()]} {weekDays[6].getDate()}, {weekDays[0].getFullYear()}
          </h3>
          <button onClick={() => setWeekAnchor(d => { const nd = new Date(d); nd.setDate(nd.getDate() + 7); return nd })}
            className="btn-secondary text-sm px-3 py-1.5">Berikutnya ›</button>
        </div>
        <div className="grid grid-cols-7 gap-1.5">
          {weekDays.map((day, i) => {
            const ds = formatDate(day)
            const daySessions = sessionsByDate(ds)
            const isToday = ds === todayStr
            const isSelected = ds === selectedDate
            return (
              <button key={i} onClick={() => setSelectedDate(ds)}
                className={`rounded-xl p-2 text-center transition-all flex flex-col items-center gap-1 border-2 ${
                  isSelected ? 'border-navy-700 bg-navy-700 text-white' :
                  isToday    ? 'border-blue-300 bg-blue-50 text-navy-900' :
                               'border-transparent bg-slate-50 text-slate-700 hover:bg-blue-50'
                }`}>
                <span className={`text-[10px] font-semibold ${isSelected ? 'text-blue-200' : 'text-slate-400'}`}>
                  {DAYS_ID[day.getDay()]}
                </span>
                <span className="font-bold text-sm sm:text-base leading-none">{day.getDate()}</span>
                {daySessions.length > 0 && (
                  <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${
                    isSelected ? 'bg-white/20 text-white' : 'bg-navy-100 text-navy-700'
                  }`}>{daySessions.length}</span>
                )}
              </button>
            )
          })}
        </div>
      </div>

      {/* Selected Day Sessions */}
      <div className="card p-4">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold text-navy-900">
            {selectedDate === todayStr ? '🗓️ Hari Ini' : `🗓️ ${new Date(selectedDate + 'T00:00:00').toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long' })}`}
          </h3>
          <button onClick={() => setShowModal(true)} className="btn-secondary text-xs py-1.5 px-3">+ Tambah Sesi</button>
        </div>

        {loading ? (
          <div className="space-y-3">{[1,2].map(i => <div key={i} className="skeleton h-16 rounded-xl" />)}</div>
        ) : selectedSessions.length === 0 ? (
          <div className="text-center py-10 text-slate-400">
            <div className="text-4xl mb-2">📭</div>
            <p className="text-sm font-medium">Tidak ada sesi belajar</p>
            <p className="text-xs mt-1">Klik "+ Tambah Sesi" untuk membuat jadwal belajar</p>
          </div>
        ) : (
          <div className="space-y-3">
            {selectedSessions.map((session) => {
              const cfg = STATUS_CFG[session.status]
              const subjectColor = session.subject_id ? SUBJECT_COLORS[session.subject_id % SUBJECT_COLORS.length] : 'bg-slate-400'
              return (
                <div key={session.id} className="flex items-start gap-3 p-3 sm:p-4 rounded-xl border border-blue-100 bg-white hover:shadow-sm transition-all group">
                  {/* Time */}
                  <div className="flex-shrink-0 text-center">
                    <p className="text-sm font-bold text-navy-900">{session.start_time}</p>
                    <p className="text-[11px] text-slate-400">{session.duration_minutes}m</p>
                  </div>
                  {/* Color bar */}
                  <div className={`w-1 self-stretch rounded-full flex-shrink-0 ${subjectColor}`} />
                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <p className={`font-semibold text-sm leading-snug ${session.status === 'completed' ? 'line-through text-slate-400' : 'text-navy-900'}`}>
                        {session.title}
                      </p>
                      <span className={`flex-shrink-0 flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full ${cfg.bg} ${cfg.text}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
                        {cfg.label}
                      </span>
                    </div>
                    {session.subject && (
                      <p className="text-[11px] text-slate-500 mt-0.5">📚 {session.subject.name}</p>
                    )}
                    {session.notes && (
                      <p className="text-xs text-slate-400 mt-1 line-clamp-1">📝 {session.notes}</p>
                    )}
                  </div>
                  {/* Actions */}
                  <div className="flex-shrink-0 flex items-center gap-1.5 opacity-60 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => handleStatusToggle(session)} title="Ganti Status"
                      className="w-7 h-7 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-600 flex items-center justify-center text-sm">
                      ✓
                    </button>
                    <button onClick={() => handleDelete(session.id)} title="Hapus"
                      className="w-7 h-7 rounded-lg bg-red-50 hover:bg-red-100 text-red-500 flex items-center justify-center text-sm">
                      ✕
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      <SessionModal open={showModal} onClose={() => setShowModal(false)}
        onSaved={s => setSessions(prev => [...prev, s].sort((a,b) => a.date.localeCompare(b.date) || a.start_time.localeCompare(b.start_time)))}
        subjects={subjects} initialDate={selectedDate} />
    </div>
  )
}
