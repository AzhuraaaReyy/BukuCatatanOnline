export type UnderstandingStatus = 'UNDERSTOOD' | 'NOT_UNDERSTOOD' | 'NEED_REVIEW';
export type ReviewResult = 'EASY' | 'HARD' | 'AGAIN';

export interface User {
  id: number;
  name: string;
  email: string;
  created_at?: string;
  updated_at?: string;
}

export interface Subject {
  id: number;
  user_id: number;
  name: string;
  description: string | null;
  created_at: string;
  updated_at: string;
  notes_count?: number;
  flashcards_count?: number;
  is_favorite?: boolean;
}

export interface Tag {
  id: number;
  user_id: number;
  name: string;
  created_at: string;
  updated_at: string;
  notes_count?: number;
}

export interface NoteImage {
  id: number;
  note_id: number;
  user_id: number;
  filename: string;
  original_name: string;
  caption: string | null;
  size: number;
  mime_type: string;
  url: string;
  created_at: string;
  updated_at: string;
}

export interface Note {
  id: number;
  user_id: number;
  subject_id: number;
  title: string;
  content: string;
  summary: string | null;
  key_points: string | null;
  is_favorite: boolean;
  understanding_status: UnderstandingStatus;
  created_at: string;
  updated_at: string;
  subject?: Subject;
  tags?: Tag[];
  flashcards_count?: number;
  images_count?: number;
  images?: NoteImage[];
}

export interface Flashcard {
  id: number;
  user_id: number;
  note_id: number;
  question: string;
  answer: string;
  next_review_at: string | null;
  last_reviewed_at: string | null;
  created_at: string;
  updated_at: string;
  note?: {
    id: number;
    title: string;
  };
}

export interface Review {
  id: number;
  flashcard_id: number;
  result: ReviewResult;
  reviewed_at: string;
}

export interface DashboardStats {
  total_subjects: number;
  total_notes: number;
  total_flashcards: number;
  notes_not_understood: number;
  reviewed_flashcards_count: number;
  flashcards_due?: number;
  streak_days?: number;
}

export interface ApiErrorResponse {
  message: string;
  errors?: Record<string, string[]>;
}

/* ─── Study Planner ─────────────────────────────── */
export type SessionStatus = 'planned' | 'completed' | 'missed';

export interface StudySession {
  id: number;
  user_id: number;
  subject_id?: number;
  title: string;
  date: string;              // "2026-08-15"
  start_time: string;        // "09:00"
  duration_minutes: number;  // 30, 60, 90 etc.
  status: SessionStatus;
  notes?: string;
  subject?: Subject;
  created_at: string;
  updated_at: string;
}

/* ─── Reminder ──────────────────────────────────── */
export type RepeatType = 'none' | 'daily' | 'weekly';

export interface Reminder {
  id: number;
  user_id: number;
  title: string;
  message?: string;
  remind_at: string;         // ISO "2026-08-15T09:00:00"
  repeat: RepeatType;
  is_active: boolean;
  note_id?: number;
  subject_id?: number;
  created_at: string;
  updated_at: string;
}

/* ─── Attachment ────────────────────────────────── */
export interface Attachment {
  id: number;
  note_id: number;
  user_id: number;
  original_name: string;
  mime_type: string;
  size: number;
  created_at: string;
  updated_at: string;
}
