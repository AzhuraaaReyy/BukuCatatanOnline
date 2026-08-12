import { Subject, Note, Tag, Flashcard, User, DashboardStats } from '../types';

export const mockUser: User = {
  id: 1,
  name: 'Budi Pratama',
  email: 'budi.pelajar@example.com',
  created_at: '2026-01-10T08:00:00Z',
};

export const mockSubjects: Subject[] = [
  {
    id: 1,
    user_id: 1,
    name: 'Pemrograman Web',
    description: 'Materi pengembangan aplikasi web modern (HTML, CSS, React, REST API)',
    created_at: '2026-01-15T09:00:00Z',
    updated_at: '2026-01-15T09:00:00Z',
    notes_count: 3,
  },
  {
    id: 2,
    user_id: 1,
    name: 'Basis Data',
    description: 'Konsep relational database, SQL query, normalisasi, dan perancangan ERD',
    created_at: '2026-01-16T10:00:00Z',
    updated_at: '2026-01-16T10:00:00Z',
    notes_count: 2,
  },
  {
    id: 3,
    user_id: 1,
    name: 'Algoritma & Struktur Data',
    description: 'Pemahaman logika komputasi, sorting, searching, dan kompleksitas Big O',
    created_at: '2026-01-20T11:00:00Z',
    updated_at: '2026-01-20T11:00:00Z',
    notes_count: 1,
  },
];

export const mockTags: Tag[] = [
  { id: 1, user_id: 1, name: 'react', created_at: '2026-01-15T09:00:00Z', updated_at: '2026-01-15T09:00:00Z', notes_count: 2 },
  { id: 2, user_id: 1, name: 'sql', created_at: '2026-01-16T10:00:00Z', updated_at: '2026-01-16T10:00:00Z', notes_count: 2 },
  { id: 3, user_id: 1, name: 'penting', created_at: '2026-01-17T08:00:00Z', updated_at: '2026-01-17T08:00:00Z', notes_count: 3 },
  { id: 4, user_id: 1, name: 'hafalan', created_at: '2026-01-18T14:00:00Z', updated_at: '2026-01-18T14:00:00Z', notes_count: 1 },
];

export const mockNotes: Note[] = [
  {
    id: 1,
    user_id: 1,
    subject_id: 1,
    title: 'Konsep Dasar React Hooks (useState & useEffect)',
    content: `React Hooks memungkinkan kita menggunakan state dan lifecycle features pada functional component.

### 1. useState
Digunakan untuk menyimpan state lokal pada komponen.
\`\`\`tsx
const [count, setCount] = useState<number>(0);
\`\`\`

### 2. useEffect
Digunakan untuk menangani side effects seperti data fetching, subscription, atau DOM manual manipulation.
\`\`\`tsx
useEffect(() => {
  console.log("Component mounted / updated");
}, []);
\`\`\`
`,
    summary: 'React Hooks mempermudah manajemen state dan side-effects tanpa perlu membuat Class Component.',
    key_points: '- useState untuk state lokal\n- useEffect untuk side effect dan lifecycle\n- Dependensi array kosong `[]` artinya hanya berjalan sekali saat mount',
    is_favorite: true,
    understanding_status: 'UNDERSTOOD',
    created_at: '2026-02-01T10:00:00Z',
    updated_at: '2026-02-01T10:00:00Z',
    subject: mockSubjects[0],
    tags: [mockTags[0], mockTags[2]],
    flashcards_count: 2,
  },
  {
    id: 2,
    user_id: 1,
    subject_id: 2,
    title: 'Normalisasi Database (1NF sampai 3NF)',
    content: `Normalisasi adalah proses pengorganisasian data dalam database untuk mengurangi redundansi data dan meningkatkan integritas data.

1. **1NF (First Normal Form)**: Setiap kolom berisi nilai atomik dan tidak ada himpunan berulang.
2. **2NF (Second Normal Form)**: Memenuhi 1NF dan setiap atribut non-key bergantung penuh pada Primary Key.
3. **3NF (Third Normal Form)**: Memenuhi 2NF dan tidak ada ketergantungan transitif (non-key attribute bergantung pada non-key attribute lain).`,
    summary: 'Normalisasi menghilangkan redundansi dan keanehan update/delete anomaly.',
    key_points: '- 1NF: nilai atomik\n- 2NF: hilangkan parsial dependency\n- 3NF: hilangkan transitive dependency',
    is_favorite: false,
    understanding_status: 'NOT_UNDERSTOOD',
    created_at: '2026-02-05T14:30:00Z',
    updated_at: '2026-02-05T14:30:00Z',
    subject: mockSubjects[1],
    tags: [mockTags[1], mockTags[2]],
    flashcards_count: 1,
  },
  {
    id: 3,
    user_id: 1,
    subject_id: 1,
    title: 'REST API Best Practices',
    content: `REST API menggunakan standar method HTTP:
- GET: mengambil data
- POST: membuat data baru
- PUT: memperbarui data
- DELETE: menghapus data

Format JSON harus konsisten dan mengembalikan status code HTTP yang relevan (200, 201, 400, 401, 403, 404, 422, 500).`,
    summary: 'Aturan umum perancangan RESTful API yang bersih dan konsisten.',
    key_points: '- Gunakan kata benda untuk URI (/api/notes)\n- Gunakan HTTP method yang sesuai\n- Selalu tangani error dengan HTTP Status Code yang tepat',
    is_favorite: true,
    understanding_status: 'UNDERSTOOD',
    created_at: '2026-02-08T09:15:00Z',
    updated_at: '2026-02-08T09:15:00Z',
    subject: mockSubjects[0],
    tags: [mockTags[0]],
    flashcards_count: 1,
  },
];

export const mockFlashcards: Flashcard[] = [
  {
    id: 1,
    user_id: 1,
    note_id: 1,
    question: 'Apa kegunaan dari array dependensi kosong `[]` pada useEffect?',
    answer: 'Menandakan bahwa efek tersebut hanya dijalankan satu kali setelah render pertama (saat komponen di-mount).',
    next_review_at: '2026-02-12T08:00:00Z',
    last_reviewed_at: '2026-02-10T08:00:00Z',
    created_at: '2026-02-01T11:00:00Z',
    updated_at: '2026-02-10T08:00:00Z',
    note: { id: 1, title: 'Konsep Dasar React Hooks (useState & useEffect)' },
  },
  {
    id: 2,
    user_id: 1,
    note_id: 2,
    question: 'Apa syarat utama dari Third Normal Form (3NF)?',
    answer: 'Harus memenuhi 2NF dan tidak mengandung Ketergantungan Transitif (Transitive Dependency).',
    next_review_at: '2026-02-12T00:00:00Z', // Due for review today
    last_reviewed_at: '2026-02-08T10:00:00Z',
    created_at: '2026-02-05T15:00:00Z',
    updated_at: '2026-02-08T10:00:00Z',
    note: { id: 2, title: 'Normalisasi Database (1NF sampai 3NF)' },
  },
  {
    id: 3,
    user_id: 1,
    note_id: 3,
    question: 'Status code HTTP berapa yang digunakan untuk merepresentasikan Unprocessable Entity / Validation Error?',
    answer: 'HTTP Status Code 422.',
    next_review_at: '2026-02-12T00:00:00Z', // Due for review today
    last_reviewed_at: null,
    created_at: '2026-02-08T09:30:00Z',
    updated_at: '2026-02-08T09:30:00Z',
    note: { id: 3, title: 'REST API Best Practices' },
  },
];

export const mockDashboardStats: DashboardStats = {
  total_subjects: mockSubjects.length,
  total_notes: mockNotes.length,
  total_flashcards: mockFlashcards.length,
  notes_not_understood: mockNotes.filter(n => n.understanding_status === 'NOT_UNDERSTOOD').length,
  reviewed_flashcards_count: 2,
};
