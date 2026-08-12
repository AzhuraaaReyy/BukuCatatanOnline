import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { flashcardService, noteService } from '../services/apiServices'
import type { Flashcard, Note } from '../types'

export default function FlashcardsPage() {
  const [flashcards, setFlashcards] = useState<Flashcard[]>([])
  const [notes, setNotes] = useState<Note[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<'all' | 'due' | 'mastered'>('all')
  const [showAdd, setShowAdd] = useState(false)
  const [form, setForm] = useState({ note_id: '', question: '', answer: '' })
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    Promise.all([flashcardService.getAll({}), noteService.getAll({})]).then(([fc, n]) => {
      setFlashcards(fc); setNotes(n); setLoading(false)
    })
  }, [])

  const now = Date.now()
  const due = flashcards.filter(f => f.next_review_at && new Date(f.next_review_at).getTime() <= now)
  const mastered = flashcards.filter(f => f.next_review_at && new Date(f.next_review_at).getTime() > now + 3 * 86_400_000)

  const filtered = filter === 'all' ? flashcards
    : filter === 'due' ? due
    : mastered

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    try {
      const fc = await flashcardService.create({
        note_id: Number(form.note_id),
        question: form.question,
        answer: form.answer,
      })
      setFlashcards(prev => [...prev, fc])
      setForm({ note_id: '', question: '', answer: '' })
      setShowAdd(false)
    } finally { setSaving(false) }
  }

  const handleDelete = async (id: number) => {
    if (!confirm('Hapus flashcard ini?')) return
    await flashcardService.delete(id)
    setFlashcards(prev => prev.filter(f => f.id !== id))
  }

  const successRate = flashcards.length > 0
    ? Math.round((mastered.length / flashcards.length) * 100) : 0

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <div>
          <h2 className="page-title">Flashcard</h2>
          <p className="text-slate-400 text-sm mt-0.5">{flashcards.length} flashcard tersimpan</p>
        </div>
        <div className="flex flex-wrap gap-2.5 self-start sm:self-auto">
          {due.length > 0 && (
            <Link to="/review"
              className="btn-secondary border-amber-300 text-amber-700 bg-amber-50 hover:bg-amber-100 text-xs sm:text-sm py-2 px-3 sm:py-2.5 sm:px-4">
              <span>⏰</span>
              Review ({due.length})
            </Link>
          )}
          <button id="add-flashcard-btn" onClick={() => setShowAdd(true)} className="btn-primary text-xs sm:text-sm py-2 px-3 sm:py-2.5 sm:px-4">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
            </svg>
            Buat Flashcard
          </button>
        </div>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-3 gap-2 sm:gap-4 mb-6">
        <div className="card p-3 sm:p-5 text-center">
          <div className="w-10 h-10 sm:w-14 sm:h-14 rounded-full bg-blue-100 flex items-center justify-center mx-auto mb-1.5 sm:mb-2">
            <span className="text-lg sm:text-2xl font-bold text-blue-700">{flashcards.length}</span>
          </div>
          <p className="text-[11px] sm:text-xs font-semibold text-slate-500">Total</p>
        </div>
        <div className="card p-3 sm:p-5 text-center">
          <div className="w-10 h-10 sm:w-14 sm:h-14 rounded-full bg-amber-100 flex items-center justify-center mx-auto mb-1.5 sm:mb-2">
            <span className="text-lg sm:text-2xl font-bold text-amber-700">{due.length}</span>
          </div>
          <p className="text-[11px] sm:text-xs font-semibold text-slate-500">Perlu Diulang</p>
        </div>
        <div className="card p-3 sm:p-5 text-center relative overflow-hidden">
          {/* Progress circle approximation */}
          <div className="w-10 h-10 sm:w-14 sm:h-14 rounded-full flex items-center justify-center mx-auto mb-1.5 sm:mb-2 relative"
            style={{ background: `conic-gradient(#10b981 ${successRate * 3.6}deg, #d1fae5 0deg)` }}>
            <div className="w-7 h-7 sm:w-10 sm:h-10 rounded-full bg-white flex items-center justify-center">
              <span className="text-xs sm:text-sm font-bold text-emerald-700">{successRate}%</span>
            </div>
          </div>
          <p className="text-[11px] sm:text-xs font-semibold text-slate-500">Dikuasai</p>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2 mb-5 overflow-x-auto pb-1 scrollbar-none">
        {[
          { id: 'all', label: `Semua (${flashcards.length})` },
          { id: 'due', label: `⏰ Perlu Diulang (${due.length})` },
          { id: 'mastered', label: `✅ Sudah Dikuasai (${mastered.length})` },
        ].map(t => (
          <button key={t.id}
            onClick={() => setFilter(t.id as typeof filter)}
            className={`flex-shrink-0 px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-medium transition-all duration-200 ${
              filter === t.id
                ? 'bg-navy-700 text-white shadow-sm'
                : 'bg-white text-slate-500 hover:bg-blue-50 border border-blue-100'
            }`}>
            {t.label}
          </button>
        ))}
      </div>

      {/* Cards Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => <div key={i} className="skeleton h-40 rounded-2xl" />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-20">
          <div className="text-6xl mb-4">🃏</div>
          <h3 className="text-lg font-bold text-navy-900 mb-2">
            {filter !== 'all' ? 'Tidak ada flashcard di kategori ini' : 'Belum ada flashcard'}
          </h3>
          <p className="text-slate-400 text-sm mb-5">
            Buat flashcard untuk membantu proses hafalan!
          </p>
          {filter === 'all' && (
            <button onClick={() => setShowAdd(true)} className="btn-primary">+ Buat Flashcard</button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map(fc => {
            const isDue = fc.next_review_at && new Date(fc.next_review_at).getTime() <= now
            return (
              <div key={fc.id} className="card card-hover group">
                {/* Status Badge */}
                <div className="flex items-center justify-between mb-3">
                  <span className={`badge ${isDue ? 'badge-red' : 'badge-green'} text-xs`}>
                    {isDue ? '⏰ Perlu Diulang' : '✅ Dikuasai'}
                  </span>
                  <button onClick={() => handleDelete(fc.id)}
                    className="text-slate-300 hover:text-red-500 transition-colors opacity-70 sm:opacity-0 sm:group-hover:opacity-100 p-1.5 rounded-lg hover:bg-red-50">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>

                {/* Question */}
                <div className="bg-blue-50 rounded-xl p-4 mb-3 min-h-[80px] flex items-center">
                  <p className="font-semibold text-navy-900 text-sm leading-relaxed line-clamp-3">
                    {fc.question}
                  </p>
                </div>

                {/* Answer preview */}
                <p className="text-xs text-slate-400 line-clamp-2">{fc.answer}</p>

                {/* Note link */}
                {fc.note && (
                  <p className="text-xs text-blue-500 mt-2 font-medium">📝 {fc.note.title}</p>
                )}
              </div>
            )
          })}
        </div>
      )}

      {/* Add Modal */}
      {showAdd && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowAdd(false)}>
          <div className="modal-box max-w-lg">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-bold text-navy-900">Buat Flashcard Baru</h2>
              <button onClick={() => setShowAdd(false)} className="text-slate-400 hover:text-slate-600 p-1">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <form onSubmit={handleAdd} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Dari Catatan</label>
                <select value={form.note_id} onChange={e => setForm(f => ({ ...f, note_id: e.target.value }))}
                  className="input-field" required>
                  <option value="">-- Pilih Catatan --</option>
                  {notes.map(n => <option key={n.id} value={n.id}>{n.title}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Pertanyaan (depan)</label>
                <textarea value={form.question} onChange={e => setForm(f => ({ ...f, question: e.target.value }))}
                  className="input-field resize-none" rows={3}
                  placeholder="Tulis pertanyaan atau konsep..." required />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Jawaban (belakang)</label>
                <textarea value={form.answer} onChange={e => setForm(f => ({ ...f, answer: e.target.value }))}
                  className="input-field resize-none" rows={3}
                  placeholder="Tulis jawaban atau penjelasan..." required />
              </div>
              <div className="flex gap-3 pt-1">
                <button type="button" onClick={() => setShowAdd(false)} className="btn-ghost flex-1 justify-center">Batal</button>
                <button type="submit" disabled={saving} className="btn-primary flex-1 justify-center">
                  {saving ? 'Menyimpan...' : 'Simpan Flashcard'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
