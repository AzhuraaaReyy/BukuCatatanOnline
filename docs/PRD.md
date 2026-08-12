\# PRD — Buku Catatan Online untuk Pelajar



\## 1. Product Overview



Buku Catatan Online adalah aplikasi web yang dirancang untuk membantu pelajar

mencatat, mengorganisasi, mencari, dan mempelajari kembali materi pembelajaran

secara digital.



Masalah utama yang ingin diselesaikan adalah kesulitan dalam mengelola banyak

catatan pembelajaran yang tersebar, sulit ditemukan kembali, serta kurangnya

struktur untuk membantu pengguna mengetahui materi yang sudah dipahami dan

materi yang masih perlu dipelajari.



Aplikasi ini berfokus pada pencatatan dan pengelolaan materi pembelajaran

sebagai fungsi utama. Fitur pembelajaran tambahan seperti flashcard dan review

digunakan untuk membantu pengguna mengulang materi, tetapi tidak mengubah

aplikasi menjadi Learning Management System yang kompleks.



\---



\## 2. Problem Statement



Pelajar sering menyimpan materi pembelajaran dalam berbagai media seperti

buku fisik, file dokumen, aplikasi catatan, screenshot, dan file PDF.



Permasalahan yang muncul antara lain:



1\. Catatan sulit dikelompokkan berdasarkan mata pelajaran.

2\. Catatan lama sulit ditemukan kembali.

3\. Materi penting bercampur dengan catatan biasa.

4\. Pengguna tidak memiliki tempat khusus untuk menandai materi yang belum

&#x20;  dipahami.

5\. Pengguna harus menggunakan aplikasi berbeda untuk mencatat dan melakukan

&#x20;  review materi.

6\. Tidak terdapat gambaran sederhana mengenai aktivitas belajar pengguna.



Aplikasi ini menyediakan satu tempat untuk mencatat dan mengorganisasi materi

pembelajaran serta menyediakan fitur pendukung untuk melakukan review.



\---



\## 3. Target User



Target utama aplikasi adalah pelajar yang membutuhkan media pencatatan

pembelajaran digital.



Contoh penggunaan:



\- Pelajar sekolah.

\- Mahasiswa.

\- Peserta kursus.

\- Pelajar yang mempelajari materi secara mandiri.



\---



\## 4. Goals



\### Primary Goals



1\. Memudahkan pengguna membuat dan mengelola catatan.

2\. Membantu pengguna mengorganisasi catatan berdasarkan subject dan tag.

3\. Memudahkan pengguna menemukan catatan menggunakan pencarian.

4\. Membantu pengguna menandai materi yang belum dipahami.

5\. Membantu pengguna menyimpan catatan penting sebagai favorite.

6\. Menyediakan flashcard sederhana untuk membantu review materi.

7\. Menampilkan aktivitas belajar pengguna secara sederhana melalui dashboard.



\### Secondary Goals



1\. Menyediakan struktur catatan yang lebih terorganisasi daripada catatan teks

&#x20;  biasa.

2\. Mengurangi ketergantungan terhadap catatan fisik.

3\. Mempermudah pengguna mengakses catatan dari perangkat yang memiliki akses

&#x20;  browser.



\---



\## 5. Non-Goals



Fitur berikut tidak termasuk dalam MVP:



\- AI tutor.

\- AI-generated summary.

\- AI-generated flashcard.

\- AI-generated quiz.

\- Chatbot pembelajaran.

\- Video conference.

\- Sistem kelas antara guru dan siswa.

\- Sistem penilaian sekolah.

\- Marketplace kursus.

\- Sinkronisasi offline kompleks.

\- Spaced repetition dengan algoritma adaptif.

\- Integrasi Google Classroom.

\- Integrasi kalender eksternal.



Fitur tersebut dapat dipertimbangkan pada versi berikutnya setelah kebutuhan

MVP telah terpenuhi.



\---



\## 6. MVP Scope



\### Authentication



Pengguna dapat:



\- Register.

\- Login.

\- Logout.



\### Dashboard



Dashboard menampilkan:



\- Jumlah subject.

\- Jumlah note.

\- Jumlah flashcard.

\- Jumlah note yang belum dipahami.

\- Catatan terbaru.

\- Flashcard yang perlu direview.



\### Subject



Pengguna dapat:



\- Membuat subject.

\- Melihat subject.

\- Mengubah subject.

\- Menghapus subject.



Contoh:



```text

Pemrograman Web

Basis Data

Algoritma

Pemrograman Java


Notes



Pengguna dapat:



Membuat note.

Melihat note.

Mengubah note.

Menghapus note.

Menentukan subject.

Menambahkan tag.

Menandai note sebagai favorite.

Menandai note sebagai belum dipahami.

Menambahkan ringkasan.

Menambahkan poin penting.

Search



Pengguna dapat mencari note berdasarkan:



Judul.

Isi.

Ringkasan.

Tags



Pengguna dapat:



Membuat tag.

Menghubungkan tag dengan note.

Melihat note berdasarkan tag.

Flashcards



Pengguna dapat:



Membuat flashcard.

Melihat flashcard.

Mengubah flashcard.

Menghapus flashcard.

Melakukan review flashcard.

Review



Sistem menyimpan informasi review terakhir dan jadwal review berikutnya.



MVP menggunakan jadwal review sederhana dan tidak menggunakan algoritma

spaced repetition adaptif.



Progress



Sistem menampilkan statistik dasar:



Jumlah note.

Jumlah subject.

Jumlah flashcard.

Jumlah note yang belum dipahami.

Jumlah flashcard yang telah direview.

7\. Functional Requirements

FR-01 Authentication



Sistem harus memungkinkan pengguna melakukan registrasi dan login.



FR-02 Subject Management



Pengguna dapat membuat, membaca, mengubah, dan menghapus subject miliknya.



FR-03 Note Management



Pengguna dapat membuat, membaca, mengubah, dan menghapus note miliknya.



FR-04 Note Organization



Setiap note dapat memiliki satu subject dan beberapa tag.



FR-05 Favorite



Pengguna dapat menandai dan menghapus tanda favorite pada note.



FR-06 Understanding Status



Pengguna dapat mengubah status pemahaman note menjadi:



UNDERSTOOD

NOT\_UNDERSTOOD

FR-07 Search



Sistem harus menyediakan pencarian note berdasarkan judul, isi, dan ringkasan.



FR-08 Flashcard



Pengguna dapat melakukan CRUD flashcard yang berhubungan dengan note.



FR-09 Review



Sistem menyimpan waktu review terakhir dan waktu review berikutnya.



FR-10 Dashboard



Sistem menampilkan statistik dasar berdasarkan data pengguna.



8\. Non-Functional Requirements

Performance



Halaman utama harus dapat menampilkan data tanpa melakukan request yang tidak

diperlukan.



Security



Pengguna hanya boleh mengakses data yang dimilikinya sendiri.



Password harus disimpan menggunakan mekanisme hashing yang disediakan oleh

framework backend.



Maintainability



Kode harus dipisahkan berdasarkan tanggung jawab masing-masing layer.



Responsiveness



Aplikasi harus dapat digunakan pada desktop dan mobile browser.



Data Integrity



Relasi database harus menggunakan foreign key dan constraint yang sesuai.



9\. Technical Requirements



Frontend:



React.js

TypeScript

Vite

Tailwind CSS



Backend:



Laravel

PHP



Database:



MySQL



API:



REST API

JSON



Authentication:



Laravel Sanctum



Development:



Git

GitHub

VS Code

10\. Success Metrics



MVP dianggap berhasil apabila:



Pengguna dapat melakukan register dan login.

Pengguna dapat membuat minimal satu subject.

Pengguna dapat membuat, mengubah, melihat, dan menghapus note.

Note dapat dikategorikan berdasarkan subject.

Note dapat dicari berdasarkan keyword.

Note dapat diberikan tag.

Note dapat ditandai favorite.

Note dapat ditandai sebagai belum dipahami.

Pengguna dapat membuat dan melakukan review flashcard.

Dashboard dapat menampilkan statistik pengguna secara benar.

Data antar pengguna tidak dapat saling diakses.

Seluruh fungsi utama dapat digunakan pada desktop dan mobile.

11\. Future Development



Setelah MVP stabil, fitur berikut dapat dipertimbangkan:



AI summary.

AI explanation.

AI flashcard generator.

AI quiz generator.

Spaced repetition adaptif.

Study planner.

Attachment file.

Reminder.

Offline support.

