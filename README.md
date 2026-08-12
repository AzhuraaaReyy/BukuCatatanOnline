# Buku Catatan Online — Aplikasi Belajar Digital Pelajar

> Personal Learning Management System berbasis web untuk mencatat, mengelola, dan mengulang materi pembelajaran secara digital.

## ✨ Fitur MVP

| Fitur | Status |
|-------|--------|
| 🔐 Autentikasi (Register, Login, Logout) | ✅ |
| 📊 Dashboard (Statistik & Review Queue) | ✅ |
| 📚 Manajemen Mata Pelajaran (Subjects) | ✅ |
| 📝 Catatan Lengkap (Rich Content + Summary + Key Points) | ✅ |
| 🏷️ Tagging Fleksibel (Scoped per User) | ✅ |
| ⭐ Favorit & Status Pemahaman | ✅ |
| 🔍 Pencarian Full-text (Judul, Isi, Ringkasan) | ✅ |
| 🃏 Flashcard Interaktif (Flip Card 3D) | ✅ |
| 🔄 Sesi Review Flashcard (Easy +3 hari, Hard +1 hari) | ✅ |
| 📈 Progress Belajar (Statistik Real DB) | ✅ |

## 🛠️ Tech Stack

| Layer | Teknologi |
|-------|-----------|
| Frontend | React 18 + TypeScript + Tailwind CSS + Vite |
| Backend | Laravel 10 + PHP 8.x + Sanctum |
| Database | MySQL 8.0 |
| Auth | Laravel Sanctum (Token-based) |
| Container | Docker + Nginx |

## 🚀 Quick Start

```bash
# Backend
cd backend && composer install && php artisan migrate && php artisan serve

# Frontend  
cd frontend && npm install && npm run dev
```

Lihat [DEPLOYMENT.md](DEPLOYMENT.md) untuk panduan lengkap.

## 📚 Dokumentasi

Dokumentasi teknis tersedia di folder [`docs/`](docs/):
- [`PRD.md`](docs/PRD.md) — Product Requirements
- [`Architecture.md`](docs/Architecture.md) — System Architecture
- [`Schema.md`](docs/Schema.md) — Database Schema
- [`Design.md`](docs/Design.md) — UI/UX Guidelines
- [`Rules.md`](docs/Rules.md) — Coding Rules & Conventions
- [`Security.md`](docs/Security.md) — Security Policies
