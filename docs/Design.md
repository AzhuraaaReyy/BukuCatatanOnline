

\---



\# 3. `Design.md`



File ini mengikuti fitur yang sudah didefinisikan di PRD, bukan membuat fitur baru secara diam-diam.



```md

\# Design — Buku Catatan Online



\## 1. Design Goals



Desain aplikasi berfokus pada:



1\. Mudah digunakan.

2\. Fokus terhadap aktivitas belajar.

3\. Navigasi sederhana.

4\. Informasi mudah ditemukan.

5\. Responsive pada desktop dan mobile.

6\. Tidak terlalu banyak elemen visual yang mengganggu proses belajar.



\---



\## 2. Main Navigation



Navigasi utama:



```text

Dashboard

My Notes

Subjects

Tags

Favorites

Flashcards

Review

Progress

Settings


Archive dan Trash dapat ditempatkan pada bagian secondary navigation.



3\. User Flow

Login

Login

&#x20;↓

Dashboard

Membuat Note

Dashboard

&#x20;↓

My Notes

&#x20;↓

Create Note

&#x20;↓

Input Title

&#x20;↓

Select Subject

&#x20;↓

Write Content

&#x20;↓

Add Tags

&#x20;↓

Save

&#x20;↓

Note Detail

Membuat Flashcard

Note Detail

&#x20;↓

Create Flashcard

&#x20;↓

Question

&#x20;↓

Answer

&#x20;↓

Save

&#x20;↓

Flashcard List

Review

Review

&#x20;↓

Flashcard

&#x20;↓

Show Question

&#x20;↓

Reveal Answer

&#x20;↓

User evaluates understanding

&#x20;↓

Save Review

&#x20;↓

Next Flashcard

4\. Dashboard Design



Dashboard terdiri dari:



Header



Menampilkan:



Nama pengguna.

Greeting.

Shortcut membuat note.

Statistic Cards



Menampilkan:



Total Subject.

Total Note.

Total Flashcard.

Note belum dipahami.

Recent Notes



Menampilkan beberapa note terbaru.



Review Section



Menampilkan flashcard yang sudah masuk jadwal review.



5\. Notes Design



Halaman Notes memiliki:



Search input.

Filter subject.

Filter tag.

Favorite filter.

Understanding status filter.

Create Note button.



Note card minimal menampilkan:



Title.

Subject.

Updated date.

Tags.

Favorite status.

Understanding status.

6\. Note Editor



Editor memiliki:



Title

Subject

Tags



Content



Summary

Key Points



\[Save]



Content editor mendukung formatting dasar dan code block.



Editor tidak mengharuskan pengguna mengisi semua field tambahan.



7\. Flashcard Design



Flashcard memiliki dua kondisi utama.



Question

┌─────────────────────────┐

│                         │

│ Apa itu Polymorphism?   │

│                         │

│    \[ Lihat Jawaban ]    │

└─────────────────────────┘

Answer

┌─────────────────────────┐

│ Apa itu Polymorphism?   │

│                         │

│ Kemampuan objek untuk   │

│ memiliki banyak bentuk. │

│                         │

│ \[ Mudah ] \[ Sulit ]     │

└─────────────────────────┘

8\. Review Design



Review page menampilkan flashcard berdasarkan next\_review\_at.



Flow:



Start Review

&#x20;↓

Question

&#x20;↓

Reveal Answer

&#x20;↓

User memilih tingkat pemahaman

&#x20;↓

System menyimpan review

&#x20;↓

Next Card



MVP tidak menggunakan algoritma spaced repetition adaptif.



9\. Progress Design



Progress hanya menampilkan statistik yang tersedia dari database.



Contoh:



Total Notes

Total Subjects

Total Flashcards

Notes Not Understood

Reviewed Flashcards



Progress tidak boleh menampilkan metrik yang belum memiliki sumber data.



10\. Design System

Typography



Gunakan hierarchy:



H1 → Page title

H2 → Section title

H3 → Card title

Body → Main content

Caption → Metadata

Spacing



Gunakan spacing konsisten berdasarkan utility scale Tailwind.



Components



Komponen reusable meliputi:



Button

Input

Textarea

Select

Modal

Card

Badge

Dropdown

SearchInput

Pagination

EmptyState

LoadingState

Toast



Komponen khusus:



NoteCard

SubjectCard

TagBadge

Flashcard

StatisticCard

ReviewCard

11\. Responsive Design



Desktop menggunakan sidebar sebagai navigasi utama.



Mobile menggunakan:



Collapsible sidebar atau drawer.

Bottom navigation untuk fungsi utama jika diperlukan.

Card yang menyesuaikan lebar layar.

Editor yang menggunakan full-width layout.



Tidak boleh membuat dua aplikasi UI berbeda untuk desktop dan mobile.

Komponen yang sama harus dapat beradaptasi menggunakan responsive utilities.



12\. Technical Design Decisions

Component Reuse



Komponen UI umum dibuat reusable untuk menghindari duplikasi.



Feature-Based Organization



Kode fitur utama dipisahkan berdasarkan domain:



notes

subjects

tags

flashcards

dashboard



Hal ini membuat pengembangan fitur baru lebih terisolasi.



Server Data



Data utama berasal dari API Laravel dan tidak boleh dianggap valid hanya

karena validasi frontend berhasil.



Loading \& Error State



Setiap request asynchronous harus memiliki minimal:



Loading state.

Success state.

Error state.

Empty State



Halaman tanpa data harus memiliki pesan yang jelas.



Contoh:



Belum ada catatan.



Buat catatan pertama untuk mulai belajar.

