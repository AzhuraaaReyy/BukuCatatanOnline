import React, { useState } from 'react';
import { RotateCw, CheckCircle2, AlertTriangle, Layers } from 'lucide-react';
import { Flashcard, ReviewResult } from '../../types';
import { Button } from '../ui/Button';

interface FlashcardProps {
  flashcard: Flashcard;
  onReviewSubmit?: (flashcardId: number, result: ReviewResult) => void;
  showNoteTitle?: boolean;
}

export const FlashcardComponent: React.FC<FlashcardProps> = ({
  flashcard,
  onReviewSubmit,
  showNoteTitle = true,
}) => {
  const [isFlipped, setIsFlipped] = useState(false);

  const handleReview = (result: ReviewResult) => {
    if (onReviewSubmit) {
      onReviewSubmit(flashcard.id, result);
    }
    setIsFlipped(false);
  };

  return (
    <div className="w-full max-w-xl mx-auto my-4 perspective-1000">
      <div
        className={`relative w-full min-h-[260px] rounded-2xl border border-slate-200 bg-white shadow-lg transition-transform duration-500 transform-style-3d ${
          isFlipped ? 'rotate-y-180' : ''
        }`}
      >
        {/* FRONT SIDE (QUESTION) */}
        <div className="absolute inset-0 w-full h-full p-6 flex flex-col justify-between backface-hidden rounded-2xl bg-gradient-to-br from-white via-slate-50/50 to-brand-50/30">
          <div>
            <div className="flex items-center justify-between text-xs font-semibold text-slate-400 mb-3">
              <span className="flex items-center gap-1.5 text-brand-600 bg-brand-50 px-2.5 py-1 rounded-md">
                <Layers className="w-3.5 h-3.5" /> FLASHCARD PERTANYAAN
              </span>
              {showNoteTitle && flashcard.note && (
                <span className="truncate max-w-[200px] text-slate-500" title={flashcard.note.title}>
                  Catatan: {flashcard.note.title}
                </span>
              )}
            </div>
            <p className="text-lg font-bold text-slate-800 leading-relaxed mt-2">
              {flashcard.question}
            </p>
          </div>

          <div className="pt-4 border-t border-slate-100 flex justify-center">
            <Button
              variant="outline"
              size="md"
              leftIcon={<RotateCw className="w-4 h-4" />}
              onClick={() => setIsFlipped(true)}
              className="border-brand-200 text-brand-700 hover:bg-brand-50 font-semibold shadow-sm"
            >
              Lihat Jawaban
            </Button>
          </div>
        </div>

        {/* BACK SIDE (ANSWER) */}
        <div className="absolute inset-0 w-full h-full p-6 flex flex-col justify-between backface-hidden rotate-y-180 rounded-2xl bg-gradient-to-br from-white via-emerald-50/30 to-teal-50/30">
          <div>
            <div className="flex items-center justify-between text-xs font-semibold text-emerald-700 mb-3">
              <span className="bg-emerald-100 px-2.5 py-1 rounded-md">JAWABAN BENAR</span>
              <button
                onClick={() => setIsFlipped(false)}
                className="text-slate-400 hover:text-slate-600 text-xs flex items-center gap-1"
              >
                <RotateCw className="w-3 h-3" /> Balik ke Pertanyaan
              </button>
            </div>
            <div className="text-base text-slate-800 leading-relaxed mt-1 bg-white/80 p-3.5 rounded-xl border border-slate-100 shadow-inner">
              {flashcard.answer}
            </div>
          </div>

          {onReviewSubmit ? (
            <div className="pt-4 border-t border-slate-100">
              <p className="text-xs text-center font-semibold text-slate-500 mb-2">
                Seberapa paham Anda dengan jawaban ini?
              </p>
              <div className="flex items-center gap-3 justify-center">
                <Button
                  variant="danger"
                  size="md"
                  leftIcon={<AlertTriangle className="w-4 h-4" />}
                  onClick={() => handleReview('HARD')}
                  className="flex-1 max-w-[160px] bg-rose-500 hover:bg-rose-600"
                >
                  Sulit (1 Hari)
                </Button>
                <Button
                  variant="primary"
                  size="md"
                  leftIcon={<CheckCircle2 className="w-4 h-4" />}
                  onClick={() => handleReview('EASY')}
                  className="flex-1 max-w-[160px] bg-emerald-600 hover:bg-emerald-700"
                >
                  Mudah (3 Hari)
                </Button>
              </div>
            </div>
          ) : (
            <div className="pt-4 border-t border-slate-100 flex justify-center">
              <Button size="sm" variant="secondary" onClick={() => setIsFlipped(false)}>
                Tutup Jawaban
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
