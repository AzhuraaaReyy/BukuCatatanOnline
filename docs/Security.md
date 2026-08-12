# Security — Buku Catatan Online

## 1. Security Overview

Buku Catatan Online merupakan aplikasi web yang menyimpan data pembelajaran
pribadi pengguna. Data yang disimpan dapat berupa catatan, ringkasan, poin
penting, tag, flashcard, dan riwayat review.

Karena sebagian besar data tersebut merupakan data milik pribadi pengguna,
sistem harus memastikan bahwa pengguna hanya dapat mengakses dan mengubah data
yang menjadi miliknya.

Security pada aplikasi ini diterapkan pada beberapa lapisan:

```text
Browser / Frontend
        ↓
Authentication
        ↓
Authorization
        ↓
Input Validation
        ↓
Business Logic
        ↓
Database
```

Frontend tidak dianggap sebagai security boundary. Semua keputusan keamanan
yang penting harus dilakukan dan diverifikasi kembali pada backend.

---

# 2. Security Goals

Tujuan keamanan aplikasi adalah:

1. Melindungi akun pengguna.
2. Mencegah pengguna mengakses data pengguna lain.
3. Mencegah manipulasi data melalui request API.
4. Melindungi password pengguna.
5. Melindungi authentication session.
6. Memvalidasi seluruh input yang masuk ke backend.
7. Mencegah akses endpoint tanpa authentication.
8. Menjaga integritas relasi database.
9. Tidak membocorkan informasi sensitif melalui response API.
10. Mencegah secret dan credential masuk ke source code atau repository.

---

# 3. Security Scope

Security mencakup resource utama berikut:

```text
users
subjects
notes
tags
note_tags
flashcards
reviews
```

Relationship ownership:

```text
User
 ├── Subjects
 ├── Notes
 └── Tags

Note
 └── Flashcards

Flashcard
 └── Reviews

Note
 └── Tags
```

Setiap resource yang berhubungan dengan pengguna harus memiliki mekanisme
untuk memastikan bahwa resource tersebut memang berada dalam ownership
pengguna yang sedang login.

---

# 4. Authentication

Authentication digunakan untuk memastikan identitas pengguna.

MVP menyediakan:

- Register.
- Login.
- Logout.

Endpoint yang membutuhkan authentication tidak boleh dapat diakses oleh
anonymous user.

Contoh:

```text
POST /api/login
POST /api/register
POST /api/logout
```

Endpoint private:

```text
GET    /api/notes
POST   /api/notes
GET    /api/notes/{id}
PUT    /api/notes/{id}
DELETE /api/notes/{id}
```

Request ke endpoint private harus memiliki authentication yang valid.

---

# 5. Authentication Technology

Authentication backend menggunakan Laravel Sanctum sesuai dengan
Architecture.md.

Frontend tidak boleh membuat sistem authentication sendiri yang menggantikan
mekanisme authentication Laravel.

Authentication harus ditangani oleh backend.

Frontend hanya bertanggung jawab terhadap:

- Menampilkan login form.
- Mengirim credential melalui koneksi HTTPS.
- Menyimpan state authentication sesuai mekanisme Sanctum.
- Menangani kondisi authenticated dan unauthenticated.
- Menghapus state client ketika logout.

---

# 6. Password Security

Password tidak boleh disimpan dalam bentuk plaintext.

Password harus di-hash menggunakan mekanisme hashing yang disediakan oleh
Laravel.

Contoh yang tidak diperbolehkan:

```php
$user->password = $request->password;
```

Password harus diproses menggunakan hashing yang sesuai dengan Laravel.

Contoh konsep:

```php
$user->password = Hash::make($request->password);
```

Password tidak boleh:

- Ditampilkan pada response API.
- Dicatat pada log.
- Dimasukkan ke database dalam plaintext.
- Dimasukkan ke Git.
- Dimasukkan ke file `.env` sebagai plaintext yang kemudian di-commit.
- Dikirim ke frontend setelah proses authentication.

---

# 7. Authorization

Authentication hanya menjawab:

> "Siapa pengguna ini?"

Authorization menjawab:

> "Apakah pengguna ini boleh mengakses resource tersebut?"

Keduanya harus diterapkan secara terpisah.

Contoh:

```text
User A
 ├── Note A
 └── Note B

User B
 ├── Note C
 └── Note D
```

User A tidak boleh:

```text
GET /api/notes/C
PUT /api/notes/C
DELETE /api/notes/C
```

meskipun User A mengetahui ID dari Note C.

Authorization harus dilakukan pada backend menggunakan Laravel Policy atau
mekanisme authorization yang sesuai.

---

# 8. Critical Ownership Rule

Backend tidak boleh mempercayai `user_id` yang dikirim oleh frontend.

Request seperti:

```json
{
  "user_id": 25,
  "title": "My Note"
}
```

tidak boleh digunakan untuk menentukan pemilik note.

Ownership harus berasal dari authenticated user.

Konsep yang benar:

```text
Authenticated User
        ↓
Backend mendapatkan user ID
        ↓
Create Note
        ↓
user_id = authenticated user ID
```

Bukan:

```text
Frontend
 ↓
Mengirim user_id
 ↓
Backend mempercayainya
```

Hal ini merupakan aturan keamanan utama aplikasi.

---

# 9. Resource Ownership

Ownership harus diperiksa untuk seluruh resource yang memiliki hubungan
dengan pengguna.

## Subjects

User hanya dapat:

- Melihat subject miliknya.
- Membuat subject untuk dirinya sendiri.
- Mengubah subject miliknya.
- Menghapus subject miliknya.

## Notes

User hanya dapat:

- Melihat note miliknya.
- Membuat note miliknya.
- Mengubah note miliknya.
- Menghapus note miliknya.

## Tags

User hanya dapat menggunakan dan mengubah tag miliknya.

## Flashcards

User hanya dapat mengakses flashcard miliknya.

## Reviews

User hanya dapat membuat atau melihat review yang berhubungan dengan
flashcard miliknya.

---

# 10. Indirect Object Access Protection

Jangan hanya memeriksa ID resource.

Contoh yang tidak aman:

```php
Note::findOrFail($id);
```

Kemudian langsung mengembalikan data.

Hal tersebut berpotensi memungkinkan pengguna mengakses note milik user lain
jika ID diketahui.

Query harus mempertimbangkan ownership.

Konsep:

```text
Authenticated User
        ↓
Find resource
        ↓
Verify ownership
        ↓
Allow / Deny
```

Authorization harus dilakukan sebelum operasi:

- Read.
- Update.
- Delete.

---

# 11. Input Validation

Semua input dari client dianggap tidak terpercaya.

Input harus divalidasi pada backend.

Contoh data note:

```text
title
content
summary
key_points
subject_id
tags
```

Backend harus memastikan:

- Tipe data sesuai.
- Field wajib tersedia.
- Panjang data sesuai.
- ID memiliki format yang benar.
- Subject benar-benar dimiliki user.
- Tag benar-benar dimiliki user.

Frontend validation hanya digunakan untuk memberikan feedback kepada user.

Frontend validation tidak menggantikan backend validation.

---

# 12. Mass Assignment Protection

Laravel Model harus melindungi field yang tidak boleh diisi langsung oleh
client.

Field seperti:

```text
user_id
```

tidak boleh dikontrol secara bebas oleh request pengguna.

Contoh:

```json
{
  "user_id": 999
}
```

harus diabaikan atau ditolak jika field tersebut bukan bagian dari input
yang diperbolehkan.

`user_id` harus ditentukan berdasarkan authenticated user.

---

# 13. SQL Injection Protection

Query database harus menggunakan Eloquent atau parameter binding Laravel.

Jangan membangun SQL menggunakan string concatenation dari input pengguna.

Tidak diperbolehkan:

```php
DB::select(
    "SELECT * FROM notes WHERE title = '$title'"
);
```

Gunakan query builder atau Eloquent.

Contoh:

```php
Note::where('title', $title)->get();
```

atau parameter binding Laravel jika raw query memang diperlukan.

---

# 14. XSS Protection

Content note dapat berisi teks yang berasal dari pengguna.

Frontend tidak boleh secara sembarangan melakukan rendering HTML yang berasal
dari pengguna tanpa sanitization yang sesuai.

Perhatian khusus diberikan terhadap:

- Note content.
- Summary.
- Key points.
- Flashcard question.
- Flashcard answer.
- Tag name.

Jika rich text editor digunakan dan menghasilkan HTML, HTML tersebut harus
diproses menggunakan mekanisme sanitization yang aman sebelum ditampilkan.

Jangan menggunakan:

```tsx
dangerouslySetInnerHTML;
```

terhadap data pengguna tanpa sanitization.

---

# 15. CSRF Protection

Request authentication yang menggunakan mekanisme cookie/session harus
mengikuti perlindungan CSRF yang disediakan oleh Laravel Sanctum dan
konfigurasi backend.

Frontend tidak boleh membuat mekanisme CSRF sendiri jika mekanisme Laravel
yang tersedia sudah digunakan.

Konfigurasi:

```text
Frontend
    ↓
Laravel Sanctum
    ↓
CSRF Protection
    ↓
Authenticated Request
```

---

# 16. CORS

Backend hanya boleh mengizinkan origin frontend yang memang digunakan oleh
aplikasi.

Jangan menggunakan konfigurasi production seperti:

```text
Access-Control-Allow-Origin: *
```

untuk endpoint private jika konfigurasi tersebut tidak diperlukan.

Origin frontend harus didefinisikan melalui konfigurasi environment.

Contoh konsep:

```text
FRONTEND_URL=https://example.com
```

Nilai sebenarnya harus disesuaikan dengan environment deployment.

---

# 17. HTTPS

Seluruh komunikasi antara frontend dan backend pada production harus
menggunakan HTTPS.

Data berikut tidak boleh dikirim melalui koneksi HTTP biasa pada production:

- Password.
- Authentication data.
- Note content.
- Flashcard content.
- User information.

Development lokal dapat menggunakan HTTP sesuai kebutuhan lingkungan
development.

---

# 18. Environment Variables

Credential dan secret tidak boleh disimpan langsung di source code.

Data sensitif harus menggunakan environment variable.

Contoh:

```text
APP_KEY
DB_PASSWORD
SANCTUM configuration
API credentials
```

File `.env` tidak boleh di-commit ke repository.

Repository harus menyediakan:

```text
.env.example
```

yang hanya berisi nama variable tanpa secret production.

Contoh:

```env
DB_DATABASE=
DB_USERNAME=
DB_PASSWORD=
```

bukan:

```env
DB_PASSWORD=my-real-production-password
```

---

# 19. Frontend Secret Rules

Frontend code dapat dilihat oleh pengguna.

Karena itu:

> Secret yang benar-benar rahasia tidak boleh ditempatkan di frontend.

Jangan memasukkan:

- Database password.
- Laravel application secret.
- Private API key.
- Service account credential.
- Admin credential.

ke dalam React source code.

Environment variable frontend juga tidak boleh dianggap sebagai tempat aman
untuk menyimpan secret karena nilai tersebut dapat masuk ke bundle frontend.

---

# 20. API Response Security

API hanya boleh mengembalikan data yang diperlukan oleh frontend.

Jangan mengembalikan:

```text
password
password hash
internal credential
private secret
```

Response user sebaiknya hanya berisi data yang diperlukan, misalnya:

```json
{
  "id": 1,
  "name": "User",
  "email": "user@example.com"
}
```

---

# 21. Error Handling

Production API tidak boleh membocorkan informasi internal.

Jangan mengirim response seperti:

```text
SQLSTATE[HY000]:
Access denied for user...
```

atau:

```text
/path/to/project/app/Services/NoteService.php:42
```

kepada pengguna.

User cukup mendapatkan pesan yang relevan.

Contoh:

```json
{
  "message": "Unable to process the request."
}
```

Detail error harus dicatat menggunakan mekanisme logging server jika
diperlukan.

---

# 22. HTTP Status Code

Gunakan status code yang sesuai.

Contoh:

```text
200 OK
201 Created
204 No Content
400 Bad Request
401 Unauthorized
403 Forbidden
404 Not Found
422 Unprocessable Entity
429 Too Many Requests
500 Internal Server Error
```

Perbedaan penting:

```text
401
→ User belum authenticated.

403
→ User sudah authenticated tetapi tidak memiliki permission.
```

---

# 23. Rate Limiting

Endpoint yang rentan terhadap abuse harus memiliki rate limiting.

Minimal rate limiting perlu dipertimbangkan untuk:

```text
POST /api/login
POST /api/register
```

dan endpoint lain yang melakukan operasi mahal atau dapat disalahgunakan.

Rate limit harus menggunakan mekanisme Laravel atau infrastructure yang
sesuai.

Tujuannya untuk mengurangi:

- Brute-force login.
- Request berlebihan.
- API abuse.

---

# 24. Authentication Abuse

Sistem harus mempertimbangkan perlindungan terhadap percobaan login
berulang.

Login endpoint tidak boleh menerima request tanpa batas.

Jika rate limiting diterapkan, response dapat menggunakan:

```text
429 Too Many Requests
```

Frontend harus memberikan pesan yang jelas kepada pengguna tanpa membocorkan
informasi internal.

---

# 25. Account Enumeration

Response authentication tidak boleh memberikan informasi berlebihan yang
memungkinkan attacker mengetahui apakah email tertentu terdaftar.

Pesan error authentication sebaiknya tidak membedakan secara detail antara:

```text
Email tidak terdaftar
```

dan:

```text
Password salah
```

jika desain authentication membutuhkan perlindungan terhadap account
enumeration.

---

# 26. Database Security

Database hanya boleh dapat diakses oleh backend.

Arsitektur:

```text
Browser
   X
   │
   │ Tidak boleh langsung mengakses MySQL
   │
Laravel API
   │
   ▼
MySQL
```

Frontend tidak boleh memiliki credential database.

MySQL user untuk aplikasi sebaiknya menggunakan privilege minimum yang
diperlukan oleh aplikasi.

---

# 27. Database Integrity

Foreign key harus digunakan sesuai Schema.md.

Relasi utama:

```text
users
 ↓
subjects
 ↓
notes
 ↓
flashcards
 ↓
reviews
```

dan:

```text
notes
 ↕
tags
```

Database constraint digunakan untuk membantu mencegah data orphan dan
hubungan data yang tidak valid.

---

# 28. Delete Security

Delete merupakan operasi yang membutuhkan authorization.

User tidak boleh menghapus resource milik user lain.

Sebelum delete:

```text
Authenticated User
        ↓
Find Resource
        ↓
Check Ownership
        ↓
Authorize
        ↓
Delete
```

Tidak diperbolehkan langsung menghapus berdasarkan ID tanpa pemeriksaan
ownership.

---

# 29. Sensitive Data Logging

Jangan mencatat data sensitif ke log.

Tidak boleh melakukan logging terhadap:

```text
password
authentication token
session credential
database password
private API key
```

Log hanya boleh berisi informasi yang diperlukan untuk debugging dan
monitoring.

---

# 30. File Upload Security

File upload tidak termasuk dalam MVP.

Oleh karena itu, endpoint upload file tidak boleh dibuat hanya karena
aplikasi mungkin membutuhkan attachment di masa depan.

Jika fitur attachment ditambahkan pada versi berikutnya, security requirement
harus diperbarui terlebih dahulu sebelum implementasi.

Minimal security yang perlu dipertimbangkan nantinya:

- Allowed file types.
- Maximum file size.
- Filename sanitization.
- Storage isolation.
- Access authorization.
- Malware scanning jika diperlukan.

---

# 31. AI Security

AI tidak termasuk dalam MVP.

Jika AI ditambahkan pada versi berikutnya, AI tidak boleh memiliki akses
langsung ke database production.

Arsitektur yang lebih aman:

```text
React
 ↓
Laravel API
 ↓
AI Service
```

bukan:

```text
React
 ↓
AI Provider dengan secret key
```

API key AI harus disimpan di backend.

Data note pengguna juga tidak boleh dikirim ke layanan AI tanpa kebutuhan,
persetujuan, dan kebijakan privasi yang sesuai.

---

# 32. Frontend Security Rules

Frontend harus:

1. Tidak menyimpan secret.
2. Tidak menentukan ownership.
3. Tidak menganggap data client sebagai trusted.
4. Tidak melewati authorization backend.
5. Tidak melakukan rendering HTML pengguna secara tidak aman.
6. Menangani authentication state dengan benar.
7. Menangani expired session.
8. Tidak menampilkan data resource yang tidak berasal dari user yang sedang
   login.

Frontend hanya merupakan client dari API.

---

# 33. Backend Security Rules

Backend harus:

1. Memvalidasi request.
2. Melakukan authentication.
3. Melakukan authorization.
4. Memeriksa ownership.
5. Melindungi mass assignment.
6. Menggunakan query parameterization/Eloquent.
7. Mengontrol response.
8. Menggunakan transaction ketika operasi membutuhkan atomicity.
9. Tidak membocorkan informasi internal.
10. Tidak mempercayai data keamanan yang berasal dari frontend.

---

# 34. AI Coding Agent Security Rules

AI coding agent atau contributor tidak boleh:

- Membuat secret baru di source code.
- Menambahkan credential ke repository.
- Mematikan authentication untuk mempermudah development.
- Menghapus authorization untuk mengatasi error.
- Menggunakan `user_id` dari request sebagai sumber ownership.
- Membuat endpoint private menjadi public tanpa alasan.
- Mengubah CORS menjadi wildcard hanya untuk menyelesaikan error frontend.
- Menonaktifkan CSRF protection tanpa alasan yang terdokumentasi.
- Menonaktifkan validation.
- Menonaktifkan Laravel Policy.
- Mengembalikan password atau credential melalui API.
- Menggunakan raw SQL dengan string concatenation.
- Menggunakan `dangerouslySetInnerHTML` tanpa sanitization.
- Menambahkan file upload tanpa security design.
- Menambahkan AI provider key ke frontend.

Jika sebuah perubahan membutuhkan pengecualian terhadap security rule, perubahan
tersebut harus didokumentasikan terlebih dahulu.

---

# 35. Dependency Security

Dependency harus dijaga tetap diperbarui dan berasal dari sumber yang
terpercaya.

Sebelum menambahkan dependency baru:

1. Pastikan dependency benar-benar diperlukan.
2. Periksa apakah fungsi tersebut dapat dilakukan dengan dependency yang sudah
   digunakan.
3. Periksa maintenance dan kompatibilitas.
4. Hindari dependency yang tidak diperlukan.
5. Jalankan security audit dependency secara berkala.

---

# 36. Production Security Checklist

Sebelum deployment production:

```text
[ ] HTTPS aktif
[ ] APP_DEBUG=false
[ ] .env tidak masuk repository
[ ] Database credential tidak berada di frontend
[ ] Authentication aktif
[ ] Authorization aktif
[ ] Ownership check aktif
[ ] Validation backend aktif
[ ] CORS dikonfigurasi dengan benar
[ ] Rate limiting aktif pada endpoint sensitif
[ ] Password menggunakan hashing
[ ] Error production tidak membocorkan stack trace
[ ] Database hanya dapat diakses oleh backend
[ ] Dependency diperiksa
[ ] Tidak ada secret di Git history
```

---

# 37. Security Testing

Security testing minimal harus mencakup:

### Authentication Test

Memastikan endpoint private menolak request tanpa authentication.

### Authorization Test

Memastikan User A tidak dapat mengakses resource User B.

### Ownership Test

Memastikan User A tidak dapat:

```text
read
update
delete
```

resource milik User B.

### Validation Test

Memastikan input invalid ditolak backend.

### SQL Injection Test

Memastikan input pengguna tidak dapat mengubah query database.

### XSS Test

Memastikan content pengguna tidak dieksekusi sebagai script ketika ditampilkan.

### Mass Assignment Test

Memastikan field seperti `user_id` tidak dapat dimanipulasi melalui request.

### Rate Limit Test

Memastikan endpoint authentication tidak dapat dipanggil secara tidak
terbatas.

---

# 38. Security Incident Response

Jika ditemukan kebocoran credential atau security vulnerability:

1. Hentikan penggunaan credential yang bocor.
2. Rotate credential yang terdampak.
3. Identifikasi sumber masalah.
4. Perbaiki vulnerability.
5. Periksa apakah data telah diakses secara tidak sah.
6. Dokumentasikan incident.
7. Tambahkan test untuk mencegah masalah yang sama terulang.

Credential yang telah bocor tidak boleh dianggap aman hanya karena file
tersebut kemudian dihapus dari source code.

---

# 39. Security Priority

Prioritas keamanan aplikasi:

```text
1. Authentication
2. Authorization
3. Ownership protection
4. Input validation
5. Secret protection
6. Database security
7. API security
8. XSS / CSRF protection
9. Rate limiting
10. Logging and monitoring
```

Security tidak boleh dikorbankan hanya untuk mempercepat development atau
menyelesaikan error sementara.

---

# 40. Definition of Security Done

Sebuah fitur dianggap memenuhi security requirement apabila:

- Authentication diterapkan jika fitur membutuhkan login.
- Authorization diterapkan pada resource private.
- Ownership telah diverifikasi.
- Input divalidasi pada backend.
- Tidak ada secret di frontend.
- Tidak ada credential di repository.
- Response tidak membocorkan data sensitif.
- Query database aman dari SQL injection.
- User-generated content ditangani dengan aman.
- Error response tidak membocorkan detail internal.
- Test security yang relevan telah dibuat.
- Dokumentasi diperbarui jika security architecture berubah.

---

# 41. Security Principle

Prinsip utama keamanan aplikasi adalah:

> Never trust the client.

Frontend dapat dimanipulasi oleh pengguna. Oleh karena itu, seluruh keputusan
keamanan harus dilakukan di backend.

Prinsip ini berlaku untuk:

- User identity.
- Ownership.
- Permission.
- Input.
- Resource ID.
- User role.
- Data yang dikirim dari browser.

Frontend digunakan untuk pengalaman pengguna.

Backend digunakan untuk enforcement keamanan.

Database digunakan untuk menjaga integritas data.

Ketiga lapisan tersebut harus bekerja bersama untuk menjaga keamanan Buku
Catatan Online.
