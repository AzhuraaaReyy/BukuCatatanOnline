import React from 'react';
import { Star, BookOpen, Layers, CheckCircle, AlertCircle, Edit, Trash2 } from 'lucide-react';
import { Note } from '../../types';
import { Card } from '../ui/Card';
import { Badge } from '../ui/Badge';

interface NoteCardProps {
  note: Note;
  onSelect: (note: Note) => void;
  onToggleFavorite?: (note: Note) => void;
  onEdit?: (note: Note) => void;
  onDelete?: (id: number) => void;
}

export const NoteCard: React.FC<NoteCardProps> = ({
  note,
  onSelect,
  onToggleFavorite,
  onEdit,
  onDelete,
}) => {
  const formattedDate = new Date(note.updated_at).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  return (
    <Card hoverable className="flex flex-col justify-between h-full group" onClick={() => onSelect(note)}>
      <div>
        {/* Header Badges */}
        <div className="flex items-center justify-between gap-2 mb-3">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-700 bg-brand-50 px-2.5 py-1 rounded-md border border-brand-200">
            <BookOpen className="w-3.5 h-3.5" />
            {note.subject?.name || 'Tanpa Subject'}
          </span>

          <div className="flex items-center gap-1">
            {onToggleFavorite && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleFavorite(note);
                }}
                className={`p-1 rounded hover:bg-slate-100 transition-colors ${
                  note.is_favorite ? 'text-amber-500' : 'text-slate-300 hover:text-amber-400'
                }`}
                title={note.is_favorite ? 'Favorit' : 'Tandai Favorit'}
              >
                <Star className="w-4 h-4 fill-current" />
              </button>
            )}

            {onEdit && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onEdit(note);
                }}
                className="p-1 text-slate-400 hover:text-brand-600 hover:bg-slate-100 rounded transition-colors"
                title="Edit Catatan"
              >
                <Edit className="w-4 h-4" />
              </button>
            )}

            {onDelete && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete(note.id);
                }}
                className="p-1 text-slate-400 hover:text-rose-600 hover:bg-slate-100 rounded transition-colors"
                title="Hapus Catatan"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Title */}
        <h3 className="text-base font-bold text-slate-800 group-hover:text-brand-600 transition-colors line-clamp-2 mb-2">
          {note.title}
        </h3>

        {/* Excerpt / Summary */}
        <p className="text-sm text-slate-600 line-clamp-3 mb-4">
          {note.summary || note.content.replace(/[#*`]/g, '')}
        </p>
      </div>

      <div>
        {/* Understanding Status & Flashcard info */}
        <div className="flex items-center justify-between text-xs mb-3 pt-3 border-t border-slate-100">
          <div className="flex items-center gap-1.5">
            {note.understanding_status === 'UNDERSTOOD' ? (
              <Badge variant="success" size="sm" className="gap-1">
                <CheckCircle className="w-3 h-3" /> Paham
              </Badge>
            ) : (
              <Badge variant="warning" size="sm" className="gap-1">
                <AlertCircle className="w-3 h-3" /> Belum Paham
              </Badge>
            )}
          </div>

          {note.flashcards_count !== undefined && note.flashcards_count > 0 && (
            <span className="text-slate-500 font-medium flex items-center gap-1">
              <Layers className="w-3.5 h-3.5 text-slate-400" />
              {note.flashcards_count} Flashcard
            </span>
          )}
        </div>

        {/* Tags & Date */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1">
            {note.tags && note.tags.length > 0 ? (
              note.tags.map((t) => (
                <span key={t.id} className="text-[11px] font-medium text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
                  #{t.name}
                </span>
              ))
            ) : (
              <span className="text-[11px] text-slate-400 italic">Tanpa Tag</span>
            )}
          </div>
          <span className="text-[11px] text-slate-400 font-normal shrink-0">{formattedDate}</span>
        </div>
      </div>
    </Card>
  );
};
