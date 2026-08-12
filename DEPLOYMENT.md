# Buku Catatan Online — Panduan Deployment

Panduan lengkap instalasi, pengembangan, dan deployment ke production untuk aplikasi **Buku Catatan Online**.

---

## 📋 Prasyarat

| Tool | Versi Minimum |
|------|--------------|
| PHP | 8.1+ |
| Composer | 2.x |
| Node.js | 18+ |
| MySQL | 8.0+ |
| Docker | 24+ (optional, untuk production) |

---

## 🚀 Instalasi Lokal (Development)

### 1. Clone Repository

```bash
git clone https://github.com/username/buku-catatan-online.git
cd buku-catatan-online
```

### 2. Setup Backend (Laravel)

```bash
cd backend

# Install dependencies
composer install

# Salin environment file
cp .env.example .env

# Generate application key
php artisan key:generate

# Edit .env sesuai konfigurasi MySQL lokal Anda
# DB_DATABASE=buku_catatan_online
# DB_USERNAME=root
# DB_PASSWORD=your_password
```

### 3. Setup Database

```bash
# Buat database MySQL
mysql -u root -p -e "CREATE DATABASE buku_catatan_online;"

# Jalankan semua migration
php artisan migrate

# (Opsional) Isi data demo
php artisan db:seed
```

### 4. Jalankan Backend Development Server

```bash
php artisan serve
# API tersedia di: http://localhost:8000
```

### 5. Setup Frontend (React)

```bash
cd ../frontend

# Install dependencies
npm install

# Jalankan development server
npm run dev
# Aplikasi tersedia di: http://localhost:5173
```

---

## 🐳 Deployment dengan Docker

### 1. Persiapkan environment production

```bash
# Buat file .env di root project
cat > .env << EOF
APP_KEY=base64:generated-key-here
DB_ROOT_PASSWORD=strong-root-password
DB_USERNAME=bco_user
DB_PASSWORD=strong-db-password
FRONTEND_URL=https://yourdomain.com
SANCTUM_STATEFUL_DOMAINS=yourdomain.com
EOF
```

### 2. Jalankan Docker Compose

```bash
docker-compose up -d --build

# Verifikasi semua container berjalan
docker-compose ps
```

### 3. Setup Database di Docker

```bash
# Masuk ke container backend
docker exec -it bco_backend bash

# Jalankan migration
php artisan migrate --force

# (Opsional) Isi seed data
php artisan db:seed
```

---

## ✅ Verifikasi Deployment

| Endpoint | Ekspektasi |
|---------|-----------|
| `GET /api/me` tanpa token | `401 Unauthorized` |
| `POST /api/login` dengan kredensial benar | `200 OK` + token |
| `GET /api/notes` dengan token valid | `200 OK` + daftar notes |
| Frontend browser | Halaman Login/Dashboard tampil |

---

## 🛡️ Checklist Security Production

- [ ] `APP_DEBUG=false` di `.env` production
- [ ] `APP_ENV=production`
- [ ] `.env` **tidak di-commit** ke Git
- [ ] HTTPS aktif di server
- [ ] CORS `FRONTEND_URL` diset ke domain production yang benar
- [ ] MySQL user menggunakan privilege minimum (SELECT, INSERT, UPDATE, DELETE saja)

---

## 📁 Struktur Direktori

```
buku-catatan-online/
├── docs/                  # Dokumentasi proyek (PRD, Schema, Design, dll)
├── frontend/              # React + TypeScript + Tailwind CSS
│   ├── src/
│   │   ├── components/    # UI & Domain components reusable
│   │   ├── layouts/       # MainLayout & AuthLayout
│   │   ├── pages/         # Semua halaman aplikasi
│   │   ├── services/      # API service layer
│   │   └── types/         # TypeScript type definitions
│   ├── Dockerfile         # Multi-stage build (Builder + Nginx)
│   └── nginx.conf         # Nginx SPA config
├── backend/               # Laravel REST API
│   ├── app/
│   │   ├── Http/Controllers/  # Auth, Notes, Subjects, Tags, Flashcards, Reviews
│   │   ├── Models/            # Eloquent models
│   │   └── Policies/          # Authorization policies
│   ├── database/migrations/   # 7 migration files
│   ├── routes/api.php         # REST API routes
│   ├── tests/Feature/         # PHPUnit Feature tests
│   └── Dockerfile
└── docker-compose.yml     # Production stack
```

---

## 🧪 Menjalankan Tests

```bash
# Backend Tests
cd backend
php artisan test
# atau dengan coverage
php artisan test --coverage

# Frontend Build Verification
cd frontend
npm run build
```
