import { useState, useEffect } from 'react'
import { reviewService } from '../services/apiServices'
import type { Flashcard } from '../types'

export default function ReviewPage() {
  const [queue, setQueue] = useState<Flashcard[]>([])
  const [currentIdx, setCurrentIdx] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const [loading, setLoading] = useState(true)
  const [answered, setAnswered] = useState(0)
  const [done, setDone] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    reviewService.getDueFlashcards().then(fc => {
      setQueue(fc); setLoading(false)
      if (fc.length === 0) setDone(true)
    })
  }, [])

  const current = queue[currentIdx]
  const total = queue.length
  const progress = total > 0 ? Math.round((answered / total) * 100) : 0

  const handleAnswer = async (rating: 'EASY' | 'HARD' | 'AGAIN') => {
    if (!current || submitting) return
    setSubmitting(true)
    try {
      await reviewService.submitReview(current.id, rating)
      setAnswered(a => a + 1)
      setFlipped(false)
      setTimeout(() => {
        if (currentIdx + 1 >= total) setDone(true)
        else setCurrentIdx(i => i + 1)
        setSubmitting(false)
      }, 200)
    } catch {
      setSubmitting(false)
    }
  }

  const ratingButtons = [
    { rating: 'AGAIN' as const,  label: 'Sulit',       emoji: '😤', cls: 'bg-red-500 hover:bg-red-600 text-white' },
    { rating: 'HARD' as const,   label: 'Cukup Paham', emoji: '🤔', cls: 'bg-amber-400 hover:bg-amber-500 text-white' },
    { rating: 'EASY' as const,   label: 'Mudah',       emoji: '😊', cls: 'bg-emerald-500 hover:bg-emerald-600 text-white' },
  ]

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-navy-200 border-t-navy-700 rounded-full animate-spin mx-auto mb-4" />
          <p className="text-slate-500 font-medium">Memuat flashcard...</p>
        </div>
      </div>
    )
  }

  if (done) {
    return (
      <div className="flex items-center justify-center min-h-[70vh] animate-fade-in px-4">
        <div className="text-center max-w-sm w-full">
          <div className="w-24 h-24 sm:w-28 sm:h-28 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <span className="text-5xl sm:text-6xl">🎉</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-navy-900 mb-2">Sesi Review Selesai!</h2>
          <p className="text-slate-500 mb-2">
            Kamu telah menyelesaikan review <strong>{answered}</strong> flashcard.
          </p>
          <p className="text-slate-400 text-sm mb-8">Lanjutkan terus — konsistensi adalah kunci! 🔑</p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <a href="/flashcards" className="btn-secondary justify-center">Lihat Semua Flashcard</a>
            <a href="/dashboard" className="btn-primary justify-center">Kembali ke Dashboard</a>
          </div>
        </div>
      </div>
    )
  }

  if (!current) return null

  return (
    <div className="max-w-2xl mx-auto animate-fade-in">
      {/* Header */}
      <div className="page-header">
        <div>
          <h2 className="page-title">Review Flashcard</h2>
          <p className="text-slate-400 text-sm">Spaced Repetition · Belajar lebih efektif</p>
        </div>
        <span className="badge badge-blue font-bold text-sm px-4 py-1.5">
          {currentIdx + 1} / {total}
        </span>
      </div>

      {/* Progress */}
      <div className="mb-6">
        <div className="flex justify-between text-xs text-slate-500 mb-2 font-medium">
          <span>Progress sesi</span>
          <span>{progress}%</span>
        </div>
        <div className="progress-bar-track h-2.5">
          <div className="progress-bar-fill h-2.5 transition-all duration-500"
            style={{ width: `${progress}%` }} />
        </div>
      </div>

      {/* Flashcard */}
      <div
        className="perspective-1000 mb-6 cursor-pointer select-none"
        onClick={() => !flipped && setFlipped(true)}
        style={{ touchAction: 'manipulation' }}
      >
        <div className={`flashcard-flip w-full ${flipped ? 'flipped' : ''}`}
          style={{ minHeight: '220px' }}>
          {/* Front */}
          <div className="flashcard-face w-full">
            <div className="card min-h-[220px] sm:min-h-[280px] flex flex-col justify-between p-5 sm:p-8">
              <div className="flex items-center justify-between">
                <span className="badge badge-blue">Pertanyaan</span>
                {!flipped && (
                  <span className="text-slate-400 text-[11px] sm:text-xs font-medium animate-pulse-soft">
                    👆 Ketuk untuk jawaban
                  </span>
                )}
              </div>
              <div className="flex-1 flex items-center justify-center py-4 sm:py-6">
                <p className="text-base sm:text-xl font-semibold text-navy-900 text-center leading-relaxed">
                  {current.question}
                </p>
              </div>
              <div className="flex items-center justify-between text-xs">
                {current.note && (
                  <span className="text-slate-400 truncate max-w-[200px]">📝 {current.note.title}</span>
                )}
                <span className="text-slate-300 text-[11px]">klik untuk flip</span>
              </div>
            </div>
          </div>

          {/* Back */}
          <div className="flashcard-back flashcard-face w-full">
            <div className="card min-h-[220px] sm:min-h-[280px] flex flex-col justify-between p-5 sm:p-8 border-2 border-navy-200">
              <div>
                <span className="badge badge-green mb-3 sm:mb-4 inline-block">Jawaban</span>
                <p className="text-navy-900 font-medium leading-relaxed text-sm sm:text-base">
                  {current.answer}
                </p>
              </div>
              <p className="text-[11px] sm:text-xs text-slate-400 text-center mt-3">
                Seberapa mudah kamu mengingat ini?
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Rating Buttons (visible after flip) */}
      {flipped && (
        <div className="grid grid-cols-3 gap-2 sm:gap-3 animate-slide-up mb-4">
          {ratingButtons.map(({ rating, label, emoji, cls }) => (
            <button
              key={rating}
              id={`review-${rating.toLowerCase()}`}
              onClick={() => handleAnswer(rating)}
              disabled={submitting}
              className={`${cls} font-semibold py-3.5 px-1 sm:py-4 sm:px-3 rounded-xl sm:rounded-2xl shadow-card transition-all
                          duration-200 active:scale-95 disabled:opacity-60 flex flex-col
                          items-center gap-1.5 min-h-[72px]`}
            >
              <span className="text-2xl sm:text-2xl">{emoji}</span>
              <span className="text-xs sm:text-sm leading-tight">{label}</span>
            </button>
          ))}
        </div>
      )}

      {/* Flip Instruction */}
      {!flipped && (
        <button
          onClick={() => setFlipped(true)}
          className="w-full py-4 rounded-2xl bg-navy-700 hover:bg-navy-800 text-white
                     font-semibold transition-all duration-200 active:scale-95"
        >
          🔄 Tampilkan Jawaban
        </button>
      )}
    </div>
  )
}
