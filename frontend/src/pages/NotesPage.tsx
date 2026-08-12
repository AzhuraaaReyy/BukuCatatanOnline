import { useState, useEffect } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { noteService, subjectService } from '../services/apiServices'
import type { Note, Subject } from '../types'

const SUBJECT_COLORS = [
  'bg-blue-500', 'bg-purple-500', 'bg-emerald-500',
  'bg-amber-500', 'bg-rose-500', 'bg-cyan-500',
]
const SUBJECT_ICONS = ['💻', '🗄️', '📐', '🌿', '📚', '🌍']

const STATUS_MAP: Record<string, { label: string; cls: string }> = {
  UNDERSTOOD:     { label: 'Paham',       cls: 'badge badge-green' },
  NOT_UNDERSTOOD: { label: 'Perlu Ulang', cls: 'badge badge-red' },
  NEED_REVIEW:    { label: 'Review',      cls: 'badge badge-yellow' },
}

function timeAgo(s: string) {
  const d = Math.floor((Date.now() - new Date(s).getTime()) / 86_400_000)
  if (d === 0) return 'Hari ini'
  if (d === 1) return 'Kemarin'
  return `${d} hari lalu`
}

function NoteListItem({ note, subjectIndex }: { note: Note; subjectIndex: number }) {
  const color = SUBJECT_COLORS[subjectIndex % SUBJECT_COLORS.length]
  const icon = SUBJECT_ICONS[subjectIndex % SUBJECT_ICONS.length]
  const status = STATUS_MAP[note.understanding_status ?? 'NOT_UNDERSTOOD']

  return (
    <Link to={`/notes/${note.id}`} className="note-list-item group">
      <div className={`w-10 h-10 rounded-xl ${color} flex items-center justify-center text-xl flex-shrink-0`}>
        {icon}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <h4 className="font-semibold text-navy-900 text-sm truncate group-hover:text-navy-700 leading-tight">
            {note.title}
          </h4>
          {note.is_favorite && <span className="text-amber-400 text-sm flex-shrink-0">⭐</span>}
        </div>
        <div className="flex items-center gap-2 mt-1 flex-wrap">
          {note.subject && (
            <span className={`badge badge-blue text-[11px] py-0.5`}>{note.subject.name}</span>
          )}
          <span className={`${status.cls} text-[11px] py-0.5`}>{status.label}</span>
          {(note.images_count ?? 0) > 0 && (
            <span className="badge bg-purple-100 text-purple-700 text-[11px] py-0.5 font-semibold">
              🖼️ {note.images_count} foto
            </span>
          )}
          {note.tags?.slice(0, 2).map(t => (
            <span key={t.id} className="badge badge-gray text-[11px] py-0.5">#{t.name}</span>
          ))}
        </div>
      </div>
      <div className="flex-shrink-0 text-right">
        <p className="text-xs text-slate-400">{timeAgo(note.updated_at)}</p>
      </div>
    </Link>
  )
}

export default function NotesPage() {
  const [searchParams] = useSearchParams()
  const [notes, setNotes] = useState<Note[]>([])
  const [subjects, setSubjects] = useState<Subject[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [activeFilter, setActiveFilter] = useState<string>('all')
  const [activeSubject, setActiveSubject] = useState<number | null>(
    searchParams.get('subject') ? Number(searchParams.get('subject')) : null
  )

  useEffect(() => {
    Promise.all([noteService.getAll({}), subjectService.getAll()]).then(([n, s]) => {
      setNotes(n); setSubjects(s); setLoading(false)
    })
  }, [])

  const filtered = notes.filter(n => {
    const matchSearch = !search || n.title.toLowerCase().includes(search.toLowerCase())
    const matchFilter = activeFilter === 'all'
      ? true
      : activeFilter === 'favorite' ? n.is_favorite
      : n.understanding_status === activeFilter
    const matchSubject = !activeSubject || n.subject_id === activeSubject
    return matchSearch && matchFilter && matchSubject
  })

  const filterTabs = [
    { id: 'all', label: 'Semua' },
    { id: 'favorite', label: '⭐ Favorit' },
    { id: 'NOT_UNDERSTOOD', label: 'Perlu Ulang' },
    { id: 'NEED_REVIEW', label: 'Review' },
    { id: 'UNDERSTOOD', label: 'Paham' },
  ]

  const getSubjectIdx = (subjectId?: number) =>
    subjects.findIndex(s => s.id === subjectId)

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
        <div>
          <h2 className="page-title">Catatan</h2>
          <p className="text-slate-400 text-sm mt-0.5">{notes.length} catatan tersimpan</p>
        </div>
        <Link id="new-note-btn" to="/notes/new" className="btn-primary self-start sm:self-auto">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
          </svg>
          Buat Catatan
        </Link>
      </div>

      {/* Search + Filters */}
      <div className="mb-5 space-y-3">
        {/* Search */}
        <div className="relative w-full sm:max-w-md">
          <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400"
            fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input type="search" value={search} onChange={e => setSearch(e.target.value)}
            className="input-field pl-11" placeholder="Cari catatan..." />
        </div>

        {/* Filter tabs */}
        <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
          {filterTabs.map(f => (
            <button key={f.id}
              onClick={() => setActiveFilter(f.id)}
              className={`flex-shrink-0 px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-medium transition-all duration-200 ${
                activeFilter === f.id
                  ? 'bg-navy-700 text-white shadow-sm'
                  : 'bg-white text-slate-500 hover:bg-blue-50 border border-blue-100'
              }`}>
              {f.label}
            </button>
          ))}
        </div>

        {/* Subject filter */}
        {subjects.length > 0 && (
          <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
            <button
              onClick={() => setActiveSubject(null)}
              className={`flex-shrink-0 px-3 py-1 rounded-full text-xs font-semibold transition-all ${
                !activeSubject ? 'bg-navy-700 text-white' : 'bg-white text-slate-500 border border-blue-100'
              }`}>
              Semua
            </button>
            {subjects.map((s, idx) => (
              <button key={s.id}
                onClick={() => setActiveSubject(s.id === activeSubject ? null : s.id)}
                className={`flex-shrink-0 flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold transition-all ${
                  activeSubject === s.id
                    ? 'bg-navy-700 text-white'
                    : 'bg-white text-slate-500 border border-blue-100 hover:bg-blue-50'
                }`}>
                <span>{SUBJECT_ICONS[idx % SUBJECT_ICONS.length]}</span>
                {s.name}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Notes List */}
      {loading ? (
        <div className="space-y-3">
          {[...Array(5)].map((_, i) => <div key={i} className="skeleton h-20 rounded-2xl" />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-20">
          <div className="text-6xl mb-4">📝</div>
          <h3 className="text-lg font-bold text-navy-900 mb-2">
            {search || activeFilter !== 'all' ? 'Catatan tidak ditemukan' : 'Belum ada catatan'}
          </h3>
          <p className="text-slate-400 text-sm mb-5">
            {search ? 'Coba kata kunci lain' : 'Buat catatan pertamamu sekarang!'}
          </p>
          <Link to="/notes/new" className="btn-primary">+ Buat Catatan</Link>
        </div>
      ) : (
        <div className="space-y-3">
          <p className="text-sm text-slate-400 font-medium">
            Menampilkan {filtered.length} catatan
          </p>
          {filtered.map(n => (
            <NoteListItem key={n.id} note={n} subjectIndex={getSubjectIdx(n.subject_id)} />
          ))}
        </div>
      )}
    </div>
  )
}
