import React from 'react';
import { BookOpen, FileText, Edit, Trash2, ArrowRight } from 'lucide-react';
import { Subject } from '../../types';
import { Card } from '../ui/Card';

interface SubjectCardProps {
  subject: Subject;
  onSelect: (subject: Subject) => void;
  onEdit: (subject: Subject) => void;
  onDelete: (id: number) => void;
}

export const SubjectCard: React.FC<SubjectCardProps> = ({
  subject,
  onSelect,
  onEdit,
  onDelete,
}) => {
  return (
    <Card hoverable className="flex flex-col justify-between h-full group" onClick={() => onSelect(subject)}>
      <div>
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="p-2.5 bg-brand-50 text-brand-600 rounded-lg group-hover:bg-brand-600 group-hover:text-white transition-colors">
            <BookOpen className="w-5 h-5" />
          </div>
          <div className="flex items-center gap-1">
            <button
              onClick={(e) => {
                e.stopPropagation();
                onEdit(subject);
              }}
              className="p-1 text-slate-400 hover:text-brand-600 hover:bg-slate-100 rounded transition-colors"
              title="Edit Subject"
            >
              <Edit className="w-4 h-4" />
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onDelete(subject.id);
              }}
              className="p-1 text-slate-400 hover:text-rose-600 hover:bg-slate-100 rounded transition-colors"
              title="Hapus Subject"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        <h3 className="text-lg font-bold text-slate-800 group-hover:text-brand-600 transition-colors mb-1.5">
          {subject.name}
        </h3>
        <p className="text-sm text-slate-600 line-clamp-2 mb-4">
          {subject.description || 'Tidak ada deskripsi.'}
        </p>
      </div>

      <div className="flex items-center justify-between pt-3 border-t border-slate-100 text-xs text-slate-500 font-medium">
        <span className="flex items-center gap-1.5">
          <FileText className="w-4 h-4 text-slate-400" />
          {subject.notes_count || 0} Catatan
        </span>
        <span className="text-brand-600 font-semibold group-hover:translate-x-0.5 transition-transform inline-flex items-center gap-1">
          Buka Notes <ArrowRight className="w-3.5 h-3.5" />
        </span>
      </div>
    </Card>
  );
};
