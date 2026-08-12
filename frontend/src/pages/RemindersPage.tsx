import { useState, useEffect } from 'react'
import { reminderService } from '../services/apiServices'
import type { Reminder, RepeatType } from '../types'

/* ─── Helpers ─────────────────────────────────────── */
const REPEAT_LABELS: Record<RepeatType, string> = {
  none: 'Sekali', daily: 'Setiap Hari', weekly: 'Setiap Minggu',
}

function formatRemindAt(iso: string): string {
  const d = new Date(iso)
  return d.toLocaleString('id-ID', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
}

function isOverdue(iso: string): boolean {
  return new Date(iso) < new Date()
}

function isDueToday(iso: string): boolean {
  const d = new Date(iso)
  const t = new Date()
  return d.getDate() === t.getDate() && d.getMonth() === t.getMonth() && d.getFullYear() === t.getFullYear()
}

/* ─── Permission Banner ───────────────────────────── */
function NotifPermissionBanner() {
  const [permission, setPermission] = useState<NotificationPermission>('default')

  useEffect(() => {
    if ('Notification' in window) setPermission(Notification.permission)
  }, [])

  if (!('Notification' in window) || permission === 'granted') return null

  const requestPermission = async () => {
    const p = await Notification.requestPermission()
    setPermission(p)
  }

  return (
    <div className="card p-4 mb-5 border-amber-200 bg-amber-50 flex items-start gap-3">
      <span className="text-2xl flex-shrink-0">🔔</span>
      <div className="flex-1">
        <p className="font-semibold text-amber-800 text-sm">Aktifkan Notifikasi Browser</p>
        <p className="text-xs text-amber-700 mt-0.5">Izinkan notifikasi agar reminder muncul tepat waktu, bahkan saat kamu di halaman lain.</p>
        {permission === 'denied' && (
          <p className="text-xs text-red-600 mt-1 font-medium">⚠️ Notifikasi diblokir. Aktifkan kembali di pengaturan browser.</p>
        )}
      </div>
      {permission !== 'denied' && (
        <button onClick={requestPermission} className="btn-primary text-xs py-1.5 px-3 flex-shrink-0">Izinkan</button>
      )}
    </div>
  )
}

/* ─── Reminder Form Modal ─────────────────────────── */
const EMPTY_FORM = {
  title: '', message: '', remind_at: '',
  repeat: 'none' as RepeatType, is_active: true,
}

function ReminderModal({ open, onClose, onSaved, editData }: {
  open: boolean; onClose: () => void; onSaved: (r: Reminder) => void; editData?: Reminder | null
}) {
  const [form, setForm] = useState({ ...EMPTY_FORM })
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (open) {
      if (editData) {
        setForm({
          title: editData.title,
          message: editData.message || '',
          remind_at: editData.remind_at.slice(0, 16),
          repeat: editData.repeat,
          is_active: editData.is_active,
        })
      } else {
        const now = new Date()
        now.setMinutes(now.getMinutes() + 60)
        setForm({ ...EMPTY_FORM, remind_at: now.toISOString().slice(0, 16) })
      }
    }
  }, [open, editData])

  if (!open) return null

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.title.trim() || !form.remind_at) return
    setSaving(true)
    try {
      let saved: Reminder
      const payload = {
        title: form.title.trim(),
        message: form.message || undefined,
        remind_at: new Date(form.remind_at).toISOString(),
        repeat: form.repeat,
        is_active: form.is_active,
      }
      if (editData) {
        saved = await reminderService.update(editData.id, payload)
      } else {
        saved = await reminderService.create(payload)
      }
      onSaved(saved)
      onClose()

      // Schedule browser notification
      if ('Notification' in window && Notification.permission === 'granted') {
        const delay = new Date(payload.remind_at).getTime() - Date.now()
        if (delay > 0 && delay < 86400000 * 3) { // within 3 days
          setTimeout(() => {
            new Notification(`🔔 ${saved.title}`, {
              body: saved.message || 'Waktunya belajar!',
              icon: '/vite.svg',
            })
          }, delay)
        }
      }
    } finally { setSaving(false) }
  }

  return (
    <div className="fixed inset-0 z-50 bg-navy-950/70 backdrop-blur-sm flex items-end sm:items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-md shadow-float animate-fade-in">
        <div className="flex items-center justify-between p-5 border-b border-blue-50">
          <h3 className="font-bold text-navy-900">
            {editData ? '✏️ Edit Reminder' : '🔔 Buat Reminder Baru'}
          </h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 text-xl font-bold">×</button>
        </div>
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div>
            <label className="text-xs font-semibold text-slate-600 mb-1 block">Judul Reminder *</label>
            <input type="text" required value={form.title}
              onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
              className="input-field" placeholder="Cth: Review Materi Matematika..." />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-600 mb-1 block">Pesan (opsional)</label>
            <textarea value={form.message}
              onChange={e => setForm(f => ({ ...f, message: e.target.value }))}
              className="input-field resize-none min-h-[60px]"
              placeholder="Pesan yang muncul saat notifikasi..." />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-slate-600 mb-1 block">Waktu Pengingat *</label>
              <input type="datetime-local" required value={form.remind_at}
                onChange={e => setForm(f => ({ ...f, remind_at: e.target.value }))}
                className="input-field" />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-600 mb-1 block">Pengulangan</label>
              <select value={form.repeat}
                onChange={e => setForm(f => ({ ...f, repeat: e.target.value as RepeatType }))}
                className="input-field">
                <option value="none">Sekali</option>
                <option value="daily">Setiap Hari</option>
                <option value="weekly">Setiap Minggu</option>
              </select>
            </div>
          </div>
          <div className="flex gap-3 pt-1">
            <button type="button" onClick={onClose} className="btn-secondary flex-1 text-sm">Batal</button>
            <button type="submit" disabled={saving} className="btn-primary flex-1 text-sm">
              {saving ? 'Menyimpan...' : '✓ Simpan Reminder'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

/* ─── Main Page ────────────────────────────────────── */
export default function RemindersPage() {
  const [reminders, setReminders] = useState<Reminder[]>([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editData, setEditData] = useState<Reminder | null>(null)
  const [filter, setFilter] = useState<'all' | 'today' | 'active'>('all')

  useEffect(() => {
    reminderService.getAll().then((r) => { setReminders(r); setLoading(false) })
  }, [])

  const handleToggleActive = async (r: Reminder) => {
    const updated = await reminderService.update(r.id, { is_active: !r.is_active })
    setReminders(prev => prev.map(x => x.id === r.id ? updated : x))
  }

  const handleDelete = async (id: number) => {
    if (!confirm('Hapus reminder ini?')) return
    await reminderService.delete(id)
    setReminders(prev => prev.filter(r => r.id !== id))
  }

  const handleSaved = (saved: Reminder) => {
    if (editData) {
      setReminders(prev => prev.map(r => r.id === saved.id ? saved : r))
    } else {
      setReminders(prev => [saved, ...prev])
    }
    setEditData(null)
  }

  const displayed = reminders.filter(r => {
    if (filter === 'today') return isDueToday(r.remind_at)
    if (filter === 'active') return r.is_active
    return true
  })

  const todayCount = reminders.filter(r => isDueToday(r.remind_at)).length

  return (
    <div className="page-container max-w-3xl mx-auto">
      {/* Header */}
      <div className="page-header">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div>
            <h1 className="page-title flex items-center gap-2">🔔 Reminder Belajar</h1>
            <p className="page-subtitle">Buat pengingat agar tidak pernah melewatkan waktu belajar.</p>
          </div>
          <button onClick={() => { setEditData(null); setShowModal(true) }} className="btn-primary flex items-center gap-2">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
            </svg>
            Buat Reminder
          </button>
        </div>
      </div>

      {/* Notification Permission */}
      <NotifPermissionBanner />

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3 mb-5">
        {[
          { label: 'Total', value: reminders.length, icon: '🔔', color: 'text-navy-900' },
          { label: 'Hari Ini', value: todayCount, icon: '📅', color: 'text-blue-600' },
          { label: 'Aktif', value: reminders.filter(r => r.is_active).length, icon: '✅', color: 'text-emerald-600' },
        ].map(s => (
          <div key={s.label} className="card p-3 sm:p-4 text-center">
            <div className="text-2xl mb-1">{s.icon}</div>
            <p className={`text-xl font-bold ${s.color}`}>{s.value}</p>
            <p className="text-[11px] text-slate-500">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2 mb-4">
        {(['all', 'today', 'active'] as const).map(f => (
          <button key={f} onClick={() => setFilter(f)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              filter === f ? 'bg-navy-700 text-white' : 'bg-white text-slate-600 border border-blue-100 hover:border-blue-300'
            }`}>
            {f === 'all' ? 'Semua' : f === 'today' ? 'Hari Ini' : 'Aktif'}
          </button>
        ))}
      </div>

      {/* Reminder List */}
      {loading ? (
        <div className="space-y-3">{[1,2,3].map(i => <div key={i} className="skeleton h-20 rounded-xl" />)}</div>
      ) : displayed.length === 0 ? (
        <div className="card p-10 text-center">
          <div className="text-5xl mb-3">🔕</div>
          <p className="font-semibold text-navy-900">Belum ada reminder</p>
          <p className="text-sm text-slate-500 mt-1">Buat reminder pertamamu agar tidak lupa belajar!</p>
          <button onClick={() => setShowModal(true)} className="btn-primary mt-4 text-sm">+ Buat Reminder</button>
        </div>
      ) : (
        <div className="space-y-3">
          {displayed.map(r => {
            const overdue = isOverdue(r.remind_at) && r.is_active
            const today = isDueToday(r.remind_at)
            return (
              <div key={r.id}
                className={`card p-4 flex items-start gap-3 transition-all group ${
                  overdue ? 'border-red-200 bg-red-50/30' :
                  today   ? 'border-blue-300 bg-blue-50/30' : ''
                }`}>
                {/* Toggle */}
                <button onClick={() => handleToggleActive(r)}
                  className={`mt-0.5 w-10 h-6 rounded-full flex-shrink-0 transition-all relative ${r.is_active ? 'bg-emerald-500' : 'bg-slate-200'}`}>
                  <span className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-all ${r.is_active ? 'left-4' : 'left-0.5'}`} />
                </button>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start gap-2 flex-wrap">
                    <p className={`font-semibold text-sm ${!r.is_active ? 'text-slate-400 line-through' : 'text-navy-900'}`}>
                      {r.title}
                    </p>
                    <div className="flex gap-1.5 flex-wrap">
                      {today && r.is_active && (
                        <span className="text-[10px] font-bold bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full">Hari Ini</span>
                      )}
                      {overdue && (
                        <span className="text-[10px] font-bold bg-red-100 text-red-600 px-2 py-0.5 rounded-full">Terlambat</span>
                      )}
                      {r.repeat !== 'none' && (
                        <span className="text-[10px] font-bold bg-purple-100 text-purple-600 px-2 py-0.5 rounded-full">
                          🔁 {REPEAT_LABELS[r.repeat]}
                        </span>
                      )}
                    </div>
                  </div>
                  {r.message && <p className="text-xs text-slate-500 mt-0.5">{r.message}</p>}
                  <p className="text-[11px] text-slate-400 mt-1">
                    🕐 {formatRemindAt(r.remind_at)}
                  </p>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-1.5 flex-shrink-0 opacity-60 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => { setEditData(r); setShowModal(true) }}
                    className="w-7 h-7 rounded-lg bg-blue-50 hover:bg-blue-100 text-navy-700 flex items-center justify-center text-sm">✏️</button>
                  <button onClick={() => handleDelete(r.id)}
                    className="w-7 h-7 rounded-lg bg-red-50 hover:bg-red-100 text-red-500 flex items-center justify-center text-sm">✕</button>
                </div>
              </div>
            )
          })}
        </div>
      )}

      <ReminderModal open={showModal} onClose={() => { setShowModal(false); setEditData(null) }}
        onSaved={handleSaved} editData={editData} />
    </div>
  )
}
