

\---



\# 2. `Architecture.md`



Di sini arsitekturnya harus mengikuti PRD. Karena PRD memilih \*\*React + Laravel + MySQL\*\*, kita tidak boleh tiba-tiba menggunakan Supabase atau Node.js sebagai backend utama.



```md

\# Architecture — Buku Catatan Online



\## 1. Architecture Overview



Aplikasi menggunakan arsitektur client-server sederhana.



Frontend menggunakan React.js dan bertanggung jawab terhadap UI serta

interaksi pengguna.



Backend menggunakan Laravel dan bertanggung jawab terhadap authentication,

business logic, authorization, validation, dan akses database.



MySQL digunakan sebagai database utama.



Arsitektur:



```text

┌─────────────────────┐

│      Browser        │

│                     │

│ React + TypeScript  │

│ Tailwind CSS        │

└──────────┬──────────┘

&#x20;          │

&#x20;          │ REST API / JSON

&#x20;          ▼

┌─────────────────────┐

│       Laravel       │

│                     │

│ Routes              │

│ Controllers         │

│ Requests            │

│ Services            │

│ Models              │

│ Policies            │

└──────────┬──────────┘

&#x20;          │

&#x20;          │ Eloquent ORM

&#x20;          ▼

┌─────────────────────┐

│        MySQL        │

│                     │

│ users               │

│ subjects            │

│ notes               │

│ tags                │

│ note\_tags            │

│ flashcards          │

│ reviews             │

└─────────────────────┘



2. Technology Stack

Frontend



React.js digunakan untuk membangun antarmuka aplikasi.



TypeScript digunakan untuk meningkatkan type safety pada kode frontend.



Vite digunakan sebagai build tool dan development server.



Tailwind CSS digunakan untuk styling karena memungkinkan pembuatan UI secara

konsisten menggunakan utility classes.



Backend



Laravel digunakan sebagai REST API backend.



Laravel dipilih karena menyediakan:



Routing.

Validation.

Authentication.

Authorization.

ORM melalui Eloquent.

Migration.

Seeder.

Testing support.

Database



MySQL digunakan sebagai relational database.



MySQL dipilih karena struktur data aplikasi memiliki banyak relasi seperti:



User → Subjects

User → Notes

Subject → Notes

Notes ↔ Tags

Note → Flashcards

Flashcard → Reviews



Relational database lebih sesuai untuk struktur tersebut dibandingkan database

dokumen.





3. Folder Structure

Frontend

frontend/

├── src/

│   ├── components/

│   ├── layouts/

│   ├── pages/

│   ├── features/

│   │   ├── auth/

│   │   ├── notes/

│   │   ├── subjects/

│   │   ├── tags/

│   │   ├── flashcards/

│   │   └── dashboard/

│   ├── services/

│   ├── hooks/

│   ├── types/

│   ├── utils/

│   ├── routes/

│   └── main.tsx

│

├── public/

└── package.json

Backend

backend/

├── app/

│   ├── Http/

│   │   ├── Controllers/

│   │   ├── Requests/

│   │   └── Resources/

│   │

│   ├── Models/

│   ├── Services/

│   └── Policies/

│

├── database/

│   ├── migrations/

│   ├── seeders/

│   └── factories/

│

├── routes/

│   └── api.php

│

├── tests/

└── composer.json




4. Request Flow



Contoh ketika pengguna membuat note:



User

&#x20;↓

React Note Editor

&#x20;↓

notesService

&#x20;↓

HTTP POST /api/notes

&#x20;↓

Laravel Route

&#x20;↓

NoteController

&#x20;↓

StoreNoteRequest

&#x20;↓

NoteService

&#x20;↓

Note Model

&#x20;↓

MySQL

&#x20;↓

JSON Response

&#x20;↓

React

&#x20;↓

UI Update



5. Authentication Flow

User

&#x20;↓

Login Form

&#x20;↓

POST /api/login

&#x20;↓

Laravel Authentication

&#x20;↓

Sanctum

&#x20;↓

Authenticated Session

&#x20;↓

React menyimpan status authentication

&#x20;↓

Request API berikutnya menggunakan session/token



Authentication harus diterapkan pada endpoint yang membutuhkan user login.





6\. Authorization



Setiap data harus diperiksa berdasarkan user yang sedang login.



Contoh:



User A

&#x20;├── Note A1

&#x20;└── Note A2



User B

&#x20;├── Note B1

&#x20;└── Note B2



User A tidak boleh membaca, mengubah, atau menghapus Note B1.



Authorization dilakukan pada backend menggunakan Policy.



Frontend tidak dianggap sebagai security boundary.






7. Technical Decisions

React



React dipilih karena aplikasi memiliki banyak interaksi UI seperti editor,

filter, search, flashcard, dan dashboard.



Laravel



Laravel dipilih untuk menyediakan API backend dengan struktur yang jelas serta

fitur authentication, validation, ORM, migration, dan authorization.



MySQL



MySQL dipilih karena data aplikasi bersifat relational.



REST API



REST API dipilih agar frontend dan backend memiliki batas tanggung jawab yang

jelas.



Service Layer



Business logic yang kompleks tidak diletakkan seluruhnya di Controller.

Service digunakan ketika suatu operasi membutuhkan beberapa langkah atau

aturan bisnis.



Policy



Policy digunakan untuk memastikan pengguna hanya dapat mengakses resource

yang dimilikinya.





8. API Responsibility



Frontend bertanggung jawab terhadap:



Rendering.

Form interaction.

Client-side validation sederhana.

State management.

API request.

UI feedback.



Backend bertanggung jawab terhadap:



Authentication.

Authorization.

Validation utama.

Business rules.

Database transaction.

Data persistence.

Response formatting.



Database bertanggung jawab terhadap:



Penyimpanan data.

Relasi.

Foreign key.

Unique constraint.

Basic data integrity.

