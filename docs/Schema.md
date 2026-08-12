

\---



\# 4. `Schema.md`



Nah, bagian ini harus \*\*benar-benar mengikuti fitur PRD\*\*. Karena kita tidak memasukkan planner, AI, attachment, atau quiz ke MVP, tabel tersebut juga \*\*tidak perlu dibuat sekarang\*\*.



```md

\# Schema — Buku Catatan Online



\## 1. Database Overview



Database menggunakan MySQL.



Entity utama:



```text

users

subjects

notes

tags

note\_tags

flashcards

reviews

Relationship:



User

&#x20;├── Subjects

&#x20;├── Notes

&#x20;└── Tags



Subject

&#x20;└── Notes



Note

&#x20;├── Flashcards

&#x20;└── Tags



Flashcard

&#x20;└── Reviews

2\. users



Menyimpan data pengguna aplikasi.



Field	Type	Constraint

id	BIGINT UNSIGNED	PK

name	VARCHAR(255)	NOT NULL

email	VARCHAR(255)	UNIQUE, NOT NULL

password	VARCHAR(255)	NOT NULL

created\_at	TIMESTAMP	NULL

updated\_at	TIMESTAMP	NULL

3\. subjects



Menyimpan mata pelajaran milik pengguna.



Field	Type	Constraint

id	BIGINT UNSIGNED	PK

user\_id	BIGINT UNSIGNED	FK users.id

name	VARCHAR(100)	NOT NULL

description	TEXT	NULL

created\_at	TIMESTAMP	NULL

updated\_at	TIMESTAMP	NULL



Relationship:



users 1 ─────── N subjects



User hanya dapat memiliki subject miliknya sendiri.



4\. notes



Menyimpan catatan pembelajaran.



Field	Type	Constraint

id	BIGINT UNSIGNED	PK

user\_id	BIGINT UNSIGNED	FK users.id

subject\_id	BIGINT UNSIGNED	FK subjects.id

title	VARCHAR(255)	NOT NULL

content	LONGTEXT	NOT NULL

summary	TEXT	NULL

key\_points	TEXT	NULL

is\_favorite	BOOLEAN	DEFAULT FALSE

understanding\_status	ENUM	DEFAULT NOT\_UNDERSTOOD

created\_at	TIMESTAMP	NULL

updated\_at	TIMESTAMP	NULL



Enum:



UNDERSTOOD

NOT\_UNDERSTOOD



Relationship:



users 1 ─────── N notes



subjects 1 ──── N notes

5\. tags



Menyimpan tag milik pengguna.



Field	Type	Constraint

id	BIGINT UNSIGNED	PK

user\_id	BIGINT UNSIGNED	FK users.id

name	VARCHAR(50)	NOT NULL

created\_at	TIMESTAMP	NULL

updated\_at	TIMESTAMP	NULL



Tag harus unik dalam scope satu user.



Contoh:



User A

&#x20;├── #database

&#x20;└── #ujian



User B

&#x20;└── #database



User A dan User B dapat memiliki nama tag yang sama karena scope tag

berdasarkan user.



6\. note\_tags



Tabel pivot untuk hubungan many-to-many antara notes dan tags.



Field	Type	Constraint

note\_id	BIGINT UNSIGNED	FK notes.id

tag\_id	BIGINT UNSIGNED	FK tags.id



Primary key:



(note\_id, tag\_id)



Relationship:



notes N ─────── N tags

7\. flashcards



Menyimpan flashcard yang berhubungan dengan note.



Field	Type	Constraint

id	BIGINT UNSIGNED	PK

user\_id	BIGINT UNSIGNED	FK users.id

note\_id	BIGINT UNSIGNED	FK notes.id

question	TEXT	NOT NULL

answer	TEXT	NOT NULL

next\_review\_at	DATETIME	NULL

last\_reviewed\_at	DATETIME	NULL

created\_at	TIMESTAMP	NULL

updated\_at	TIMESTAMP	NULL



Relationship:



notes 1 ─────── N flashcards



user\_id disimpan untuk mempermudah ownership query dan authorization.



8\. reviews



Menyimpan histori review flashcard.



Field	Type	Constraint

id	BIGINT UNSIGNED	PK

flashcard\_id	BIGINT UNSIGNED	FK flashcards.id

result	ENUM	NOT NULL

reviewed\_at	DATETIME	NOT NULL

created\_at	TIMESTAMP	NULL

updated\_at	TIMESTAMP	NULL



Enum:



EASY

HARD



Relationship:



flashcards 1 ─────── N reviews



MVP hanya menyimpan hasil review.



Sistem tidak menggunakan algoritma spaced repetition adaptif.



9\. Foreign Key Rules

subjects.user\_id

→ users.id

ON DELETE CASCADE



notes.user\_id

→ users.id

ON DELETE CASCADE



notes.subject\_id

→ subjects.id

ON DELETE CASCADE



tags.user\_id

→ users.id

ON DELETE CASCADE



note\_tags.note\_id

→ notes.id

ON DELETE CASCADE



note\_tags.tag\_id

→ tags.id

ON DELETE CASCADE



flashcards.user\_id

→ users.id

ON DELETE CASCADE



flashcards.note\_id

→ notes.id

ON DELETE CASCADE



reviews.flashcard\_id

→ flashcards.id

ON DELETE CASCADE

10\. Ownership Rules



Semua resource harus memiliki ownership yang dapat diverifikasi.



Contoh:



User

&#x20;↓

Subject

&#x20;↓

Note

&#x20;↓

Flashcard

&#x20;↓

Review



User tidak boleh mengakses resource milik user lain.



Authorization dilakukan pada backend.



11\. Indexes



Index minimal:



users.email

subjects.user\_id

notes.user\_id

notes.subject\_id

notes.updated\_at

tags.user\_id

flashcards.user\_id

flashcards.note\_id

flashcards.next\_review\_at

reviews.flashcard\_id



Untuk pivot:



PRIMARY KEY(note\_id, tag\_id)

12\. Data Integrity



Database menggunakan:



Primary key.

Foreign key.

Unique constraint.

Not null constraint.

Default value.

Enum untuk status terbatas.



Business authorization tidak hanya bergantung pada foreign key.



Backend tetap harus memeriksa ownership resource.

