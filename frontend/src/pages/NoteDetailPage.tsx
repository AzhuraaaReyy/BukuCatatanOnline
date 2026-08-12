import { useState, useEffect } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { noteService, flashcardService } from '../services/apiServices'
import { NoteImagesSection } from '../components/domain/NoteImagesSection'
import { FormattedContent } from '../components/domain/FormattedContent'
import { AttachmentSection } from '../components/domain/AttachmentSection'
import type { Note, Flashcard } from '../types'

const STATUS_CONFIG: Record<string, { label: string; badge: string; icon: string }> = {
  UNDERSTOOD:     { label: 'Paham',       badge: 'badge badge-green',  icon: '✅' },
  NOT_UNDERSTOOD: { label: 'Belum Paham', badge: 'badge badge-red',    icon: '😕' },
  NEED_REVIEW:    { label: 'Perlu Review',badge: 'badge badge-yellow', icon: '🤔' },
}

export default function NoteDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [note, setNote] = useState<Note | null>(null)
  const [flashcards, setFlashcards] = useState<Flashcard[]>([])
  const [loading, setLoading] = useState(true)
  const [showCreateFC, setShowCreateFC] = useState(false)
  const [fcForm, setFcForm] = useState({ question: '', answer: '' })
  const [savingFC, setSavingFC] = useState(false)
  const [activeTab, setActiveTab] = useState<'content' | 'summary' | 'keypoints'>('content')

  useEffect(() => {
    if (!id) return
    Promise.all([
      noteService.getById(Number(id)),
      flashcardService.getAll({ note_id: Number(id) })
    ]).then(([n, fc]) => {
      setNote(n); setFlashcards(fc); setLoading(false)
    })
  }, [id])

  const handleDelete = async () => {
    if (!note || !confirm('Hapus catatan ini?')) return
    await noteService.delete(note.id)
    navigate('/notes')
  }

  const handleCreateFlashcard = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!note) return
    setSavingFC(true)
    try {
      const fc = await flashcardService.create({
        note_id: note.id,
        question: fcForm.question,
        answer: fcForm.answer,
      })
      setFlashcards(prev => [...prev, fc])
      setFcForm({ question: '', answer: '' })
      setShowCreateFC(false)
    } finally { setSavingFC(false) }
  }

  if (loading) {
    return (
      <div className="animate-pulse space-y-4 max-w-5xl mx-auto">
        <div className="skeleton h-10 rounded-2xl w-1/3" />
        <div className="skeleton h-64 rounded-2xl" />
        <div className="skeleton h-40 rounded-2xl" />
      </div>
    )
  }

  if (!note) {
    return (
      <div className="text-center py-20">
        <div className="text-6xl mb-4">🔍</div>
        <h3 className="text-lg font-bold text-navy-900 mb-2">Catatan tidak ditemukan</h3>
        <Link to="/notes" className="btn-primary">Kembali ke Catatan</Link>
      </div>
    )
  }

  const status = STATUS_CONFIG[note.understanding_status ?? 'NOT_UNDERSTOOD']

  return (
    <div className="animate-fade-in max-w-5xl mx-auto">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-xs text-slate-400 mb-4 font-medium">
        <Link to="/notes" className="hover:text-navy-600">Catatan</Link>
        <span>›</span>
        {note.subject && (
          <>
            <span>{note.subject.name}</span>
            <span>›</span>
          </>
        )}
        <span className="text-navy-700 truncate">{note.title}</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-5">
        {/* ── Main Content ── */}
        <div className="lg:col-span-3 space-y-4">
          {/* Title Card */}
          <div className="card p-4 sm:p-5">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 mb-4">
              <div className="flex-1 min-w-0">
                <h1 className="text-xl sm:text-2xl font-bold text-navy-900 leading-tight mb-2">
                  {note.title}
                </h1>
                <div className="flex flex-wrap items-center gap-2">
                  {note.subject && (
                    <span className="badge badge-blue text-xs">{note.subject.name}</span>
                  )}
                  <span className={status.badge + ' text-xs'}>
                    {status.icon} {status.label}
                  </span>
                  {note.is_favorite && (
                    <span className="badge bg-amber-100 text-amber-700 text-xs">⭐ Favorit</span>
                  )}
                  {note.tags?.map(t => (
                    <span key={t.id} className="badge badge-gray text-xs">#{t.name}</span>
                  ))}
                </div>
              </div>
              <div className="flex items-center gap-2 self-start">
                <Link to={`/notes/${note.id}/edit`}
                  className="btn-secondary text-xs py-1.5 px-3">
                  ✏️ Edit
                </Link>
                <button onClick={handleDelete}
                  className="btn-danger text-xs py-1.5 px-3">
                  🗑️ Hapus
                </button>
              </div>
            </div>

            {/* Tab navigation */}
            <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none border-b border-blue-50 mb-4">
              {[
                { id: 'content' as const, label: '📝 Isi Catatan' },
                ...(note.summary ? [{ id: 'summary' as const, label: '💡 Ringkasan' }] : []),
                ...(note.key_points ? [{ id: 'keypoints' as const, label: '🔑 Poin Kunci' }] : []),
              ].map(tab => (
                <button key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex-shrink-0 text-xs sm:text-sm font-medium px-3 py-1.5 rounded-lg transition-all ${
                    activeTab === tab.id
                      ? 'bg-navy-700 text-white'
                      : 'text-slate-400 hover:bg-blue-50 hover:text-navy-700'
                  }`}>
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Content */}
            {activeTab === 'content' && (
              <FormattedContent text={note.content} />
            )}
            {activeTab === 'summary' && note.summary && (
              <div className="bg-blue-50 rounded-xl p-5 text-slate-700 text-sm leading-relaxed whitespace-pre-wrap">
                {note.summary}
              </div>
            )}
            {activeTab === 'keypoints' && note.key_points && (
              <div className="space-y-2">
                {note.key_points.split('\n').filter(Boolean).map((point, i) => (
                  <div key={i} className="flex items-start gap-3 bg-emerald-50 rounded-xl p-3">
                    <div className="w-5 h-5 bg-emerald-500 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0 mt-0.5">
                      {i + 1}
                    </div>
                    <p className="text-slate-700 text-sm">{point.replace(/^[-•*]\s*/, '')}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Flashcards Section */}
          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-navy-900 text-base">
                🃏 Flashcard Terkait ({flashcards.length})
              </h3>
              <button
                onClick={() => setShowCreateFC(true)}
                className="btn-primary text-xs py-2">
                + Buat Flashcard
              </button>
            </div>

            {flashcards.length === 0 ? (
              <div className="text-center py-8 text-slate-400">
                <div className="text-4xl mb-2">🃏</div>
                <p className="text-sm">Belum ada flashcard untuk catatan ini.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {flashcards.map(fc => (
                  <div key={fc.id} className="bg-blue-50 rounded-xl p-4 border border-blue-100">
                    <p className="font-semibold text-navy-900 text-sm mb-2">{fc.question}</p>
                    <p className="text-slate-500 text-xs line-clamp-2">{fc.answer}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Images & Screenshots Section */}
          <NoteImagesSection noteId={note.id} />

          {/* Attachment File Section */}
          <AttachmentSection noteId={note.id} />
        </div>

        {/* ── Right Panel ── */}
        <div className="space-y-4">
          {/* Meta Info */}
          <div className="card">
            <h4 className="font-bold text-navy-900 text-sm mb-3">📊 Info Catatan</h4>
            <div className="space-y-2.5 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-400">Mata Pelajaran</span>
                <span className="font-semibold text-navy-900">{note.subject?.name ?? '—'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Status</span>
                <span className={status.badge + ' text-[11px]'}>{status.icon} {status.label}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Flashcard</span>
                <span className="font-semibold text-navy-900">{flashcards.length}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Diperbarui</span>
                <span className="font-semibold text-navy-900 text-right">
                  {new Date(note.updated_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}
                </span>
              </div>
            </div>
          </div>

          {/* Tags */}
          {(note.tags?.length ?? 0) > 0 && (
            <div className="card">
              <h4 className="font-bold text-navy-900 text-sm mb-3">🏷️ Tag</h4>
              <div className="flex flex-wrap gap-2">
                {note.tags?.map(t => (
                  <span key={t.id} className="badge badge-blue">#{t.name}</span>
                ))}
              </div>
            </div>
          )}

          {/* Quick Actions */}
          <div className="card">
            <h4 className="font-bold text-navy-900 text-sm mb-3">⚡ Aksi</h4>
            <div className="space-y-2">
              <Link to={`/notes/${note.id}/edit`}
                className="flex items-center gap-2 p-2.5 rounded-xl text-sm font-medium
                           text-slate-600 hover:bg-blue-50 hover:text-navy-700 transition-colors">
                ✏️ Edit Catatan
              </Link>
              <Link to="/review"
                className="flex items-center gap-2 p-2.5 rounded-xl text-sm font-medium
                           text-slate-600 hover:bg-blue-50 hover:text-navy-700 transition-colors">
                🃏 Review Flashcard
              </Link>
              <button onClick={handleDelete}
                className="flex items-center gap-2 p-2.5 rounded-xl text-sm font-medium
                           text-red-500 hover:bg-red-50 transition-colors w-full">
                🗑️ Hapus Catatan
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Create Flashcard Modal */}
      {showCreateFC && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowCreateFC(false)}>
          <div className="modal-box">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-bold text-navy-900">Buat Flashcard</h2>
              <button onClick={() => setShowCreateFC(false)} className="text-slate-400 hover:text-slate-600 p-1">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <form onSubmit={handleCreateFlashcard} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Pertanyaan</label>
                <textarea value={fcForm.question}
                  onChange={e => setFcForm(f => ({ ...f, question: e.target.value }))}
                  className="input-field resize-none" rows={3}
                  placeholder="Tulis pertanyaan..." required autoFocus />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Jawaban</label>
                <textarea value={fcForm.answer}
                  onChange={e => setFcForm(f => ({ ...f, answer: e.target.value }))}
                  className="input-field resize-none" rows={3}
                  placeholder="Tulis jawaban..." required />
              </div>
              <div className="flex gap-3 pt-1">
                <button type="button" onClick={() => setShowCreateFC(false)} className="btn-ghost flex-1 justify-center">
                  Batal
                </button>
                <button type="submit" disabled={savingFC} className="btn-primary flex-1 justify-center">
                  {savingFC ? 'Menyimpan...' : 'Simpan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
