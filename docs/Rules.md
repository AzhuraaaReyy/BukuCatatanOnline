

\---



\# 5. `Rules.md`



File terakhir digunakan untuk menjaga agar developer maupun AI yang membantu proyek \*\*tidak merusak konsistensi empat file sebelumnya\*\*.



```md

\# Rules — Buku Catatan Online



\## 1. General Rule



Semua perubahan sistem harus konsisten dengan:



```text

PRD.md

Architecture.md

Design.md

Schema.md

Rules.md


Jika terdapat konflik antara implementasi dan dokumentasi, dokumentasi harus

diperiksa sebelum melakukan perubahan kode.



Jangan menambahkan fitur baru secara diam-diam.



2\. Feature Rule



Fitur MVP yang diperbolehkan:



Authentication.

Dashboard.

Subjects.

Notes.

Tags.

Favorites.

Understanding status.

Search.

Flashcards.

Review.

Progress.



Fitur di luar MVP harus dianggap sebagai future feature sampai secara eksplisit

ditambahkan ke PRD.



3\. AI Contributor Rules



AI tidak boleh:



Mengubah arsitektur tanpa alasan.

Mengganti database MySQL dengan database lain.

Mengganti Laravel sebagai backend utama.

Mengganti React sebagai frontend utama.

Menambahkan dependency besar tanpa kebutuhan yang jelas.

Membuat tabel database yang belum didefinisikan.

Membuat endpoint untuk fitur yang belum ada di PRD.

Mengubah nama field database tanpa memperbarui Schema.md.

Mengubah API contract tanpa memperbarui dokumentasi terkait.

Menghapus fitur yang sudah didefinisikan tanpa persetujuan.

4\. Coding Convention

TypeScript



Gunakan TypeScript strict typing.



Hindari:



const data: any = ...



Gunakan interface atau type yang sesuai.



Contoh:



interface Note {

&#x20; id: number;

&#x20; title: string;

&#x20; content: string;

&#x20; subjectId: number;

}

5\. React Rules



Component harus memiliki satu tanggung jawab utama.



Hindari component yang terlalu besar.



Jika component sudah menangani:



API request.

Form.

Modal.

Table.

Filtering.

Pagination.



secara bersamaan, pertimbangkan memecahnya menjadi beberapa component.



6\. Naming



React component:



PascalCase



Contoh:



NoteCard.tsx

Flashcard.tsx

SubjectCard.tsx



Function:



camelCase



Contoh:



createNote()

updateNote()

deleteNote()



Database:



snake\_case



Contoh:



user\_id

subject\_id

next\_review\_at

7\. Laravel Rules



Controller bertanggung jawab terhadap:



Menerima request.

Memanggil service bila diperlukan.

Mengembalikan response.



Validation menggunakan Form Request untuk request yang membutuhkan validasi

kompleks.



Business logic tidak boleh menumpuk di Controller.



Model bertanggung jawab terhadap:



Relationship.

Cast.

Model-specific behavior.



Policy bertanggung jawab terhadap authorization.



8\. API Rules



Endpoint menggunakan pola REST.



Contoh:



GET    /api/notes

POST   /api/notes

GET    /api/notes/{id}

PUT    /api/notes/{id}

DELETE /api/notes/{id}



Subject:



GET    /api/subjects

POST   /api/subjects

GET    /api/subjects/{id}

PUT    /api/subjects/{id}

DELETE /api/subjects/{id}



Flashcards:



GET    /api/flashcards

POST   /api/flashcards

GET    /api/flashcards/{id}

PUT    /api/flashcards/{id}

DELETE /api/flashcards/{id}

9\. Security Rules



Frontend tidak dianggap sebagai security boundary.



Validasi frontend hanya digunakan untuk memberikan feedback cepat kepada

pengguna.



Semua validasi penting harus dilakukan kembali di backend.



Semua endpoint private harus membutuhkan authentication.



Ownership harus diverifikasi pada backend.



Jangan pernah mempercayai user\_id yang dikirim dari frontend sebagai sumber

ownership.



User ID harus berasal dari authenticated user.



10\. Database Rules



Semua perubahan struktur database harus menggunakan Laravel migration.



Jangan mengubah database production secara manual tanpa migration.



Setiap foreign key harus memiliki alasan yang jelas.



Gunakan constraint database untuk menjaga data integrity.



11\. Error Handling



API harus memberikan response error yang konsisten.



Frontend harus menangani minimal:



Loading

Success

Error

Empty



Jangan menampilkan error database mentah kepada pengguna.



12\. Git Rules



Commit harus menggambarkan perubahan yang dilakukan.



Contoh:



feat: add note management

feat: add flashcard review

fix: validate note ownership

refactor: extract note service

docs: update schema



Jangan menggunakan commit seperti:



update

fix

test

aaa

final

final2

13\. Documentation Rule



Jika implementasi mengubah:



Fitur → update PRD.md.

Arsitektur → update Architecture.md.

UI flow → update Design.md.

Database → update Schema.md.

Development constraint → update Rules.md.



Dokumentasi dan implementasi harus tetap sinkron.



14\. Dependency Rule



Jangan menambahkan library hanya karena library tersebut populer.



Sebelum menambahkan dependency:



Pastikan masalah tidak dapat diselesaikan dengan dependency yang sudah ada.

Pastikan dependency benar-benar dibutuhkan.

Pertimbangkan maintenance.

Dokumentasikan alasan jika dependency memiliki dampak besar.

15\. Scope Control



Jangan memperluas MVP tanpa alasan.



Jika menemukan kebutuhan baru seperti:



AI

Quiz

Planner

Attachment

Notification

Offline Mode



jangan langsung implementasikan.



Tambahkan terlebih dahulu sebagai proposal future feature dan evaluasi terhadap

scope proyek.



16\. Consistency Rule



Entity yang digunakan pada frontend, backend, dan database harus memiliki

makna yang sama.



Contoh:



Note



harus tetap berarti catatan pembelajaran pada seluruh sistem.



Jangan menggunakan Note, Document, dan Article sebagai tiga istilah berbeda

untuk entity yang sama.



Status understanding harus menggunakan:



UNDERSTOOD

NOT\_UNDERSTOOD



Jangan membuat status lain tanpa memperbarui PRD dan Schema.



17\. No-Hallucination Rule



AI atau contributor tidak boleh menganggap sebuah fitur sudah tersedia jika

fitur tersebut belum didefinisikan atau diimplementasikan.



Jika sebuah informasi teknis tidak diketahui, jangan membuat asumsi seolah-olah

informasi tersebut sudah pasti.



Gunakan kode dan dokumentasi yang sudah ada sebagai sumber utama.



18\. Definition of Done



Sebuah fitur dianggap selesai apabila:



Implementasi frontend selesai.

API backend selesai.

Validation tersedia.

Authorization tersedia jika diperlukan.

Database migration tersedia jika ada perubahan schema.

Error state tersedia.

Loading state tersedia.

Responsive UI tersedia.

Test yang relevan tersedia.

Dokumentasi diperbarui jika terdapat perubahan requirement.

19\. Priority



Urutan prioritas pengembangan:



1\. Correctness

2\. Security

3\. Data integrity

4\. Maintainability

5\. Usability

6\. Performance

7\. Visual polish



Fitur tidak boleh mengorbankan security atau data integrity hanya untuk

mempercepat development.




\---



\# 🔗 Hubungan Kelima File



Yang paling penting adalah \*\*kelima file tersebut sekarang membentuk satu rantai\*\*, bukan lima dokumen yang berdiri sendiri.



```text

&#x20;                   ┌──────────────┐

&#x20;                   │   PRD.md     │

&#x20;                   │ WHAT \& WHY    │

&#x20;                   └──────┬───────┘

&#x20;                          │

&#x20;                          ▼

&#x20;                ┌──────────────────┐

&#x20;                │ Architecture.md  │

&#x20;                │ HOW SYSTEM WORKS │

&#x20;                └────────┬─────────┘

&#x20;                         │

&#x20;             ┌───────────┴───────────┐

&#x20;             ▼                       ▼

&#x20;      ┌────────────┐          ┌────────────┐

&#x20;      │ Design.md  │          │ Schema.md  │

&#x20;      │ UI / UX    │          │ DATA       │

&#x20;      └─────┬──────┘          └─────┬──────┘

&#x20;            │                       │

&#x20;            └───────────┬───────────┘

&#x20;                        ▼

&#x20;                 ┌────────────┐

&#x20;                 │ Rules.md   │

&#x20;                 │ CONSTRAINTS│

&#x20;                 └────────────┘

Contohnya, kita menetapkan di PRD bahwa MVP memiliki:



Notes + Subjects + Tags + Favorites + Flashcards + Review



Maka di Architecture domain tersebut harus tersedia.



Kemudian di Design harus ada UI untuk domain tersebut.



Lalu di Schema harus ada tabel yang memang dibutuhkan:



users

subjects

notes

tags

note\_tags

flashcards

reviews



Dan terakhir Rules melarang AI/developer menambahkan misalnya tabel:



ai\_chats

quiz\_questions

study\_plans

attachments

notifications



karena fitur tersebut belum masuk MVP.



Itulah yang membuat kelima file ini konsisten dan mencegah AI coding agent melakukan hal-hal seperti "saya sekalian tambahkan AI chatbot, notification, quiz, dan calendar" padahal fitur tersebut belum menjadi requirement.



Struktur project dokumentasinya



Saya sarankan meletakkannya seperti ini:



project-root/

│

├── docs/

│   ├── PRD.md

│   ├── Architecture.md

│   ├── Design.md

│   ├── Schema.md

│   └── Rules.md

│

├── frontend/

│

├── backend/

│

├── .gitignore

└── README.md



Dengan struktur ini, kelima file tersebut dapat menjadi "source of truth" proyek. Sebelum AI atau contributor mengubah kode, mereka dapat membaca PRD.md untuk mengetahui apa yang harus dibuat, Architecture.md untuk mengetahui bagaimana sistem dibangun, Design.md untuk mengetahui bagaimana UI/UX bekerja, Schema.md untuk mengetahui bagaimana data disimpan, dan Rules.md untuk mengetahui apa yang boleh dan tidak boleh dilakukan.

