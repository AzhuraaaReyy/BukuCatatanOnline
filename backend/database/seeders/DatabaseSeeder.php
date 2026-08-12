<?php

namespace Database\Seeders;

use App\Models\User;
use App\Models\Subject;
use App\Models\Note;
use App\Models\Tag;
use App\Models\Flashcard;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     * Seeder ini HANYA untuk keperluan development dan testing lokal.
     */
    public function run(): void
    {
        // Buat demo user
        $user = User::create([
            'name' => 'Demo Pelajar',
            'email' => 'demo@bukucatatan.id',
            'password' => Hash::make('password123'),
        ]);

        // Buat subjects
        $subjects = [
            ['name' => 'Pemrograman Web', 'description' => 'HTML, CSS, JavaScript, React, REST API'],
            ['name' => 'Basis Data', 'description' => 'SQL, ERD, Normalisasi, MySQL'],
            ['name' => 'Algoritma & Struktur Data', 'description' => 'Sorting, Searching, Big O Complexity'],
        ];

        $createdSubjects = [];
        foreach ($subjects as $subjectData) {
            $createdSubjects[] = $user->subjects()->create($subjectData);
        }

        // Buat tags
        $tags = ['react', 'sql', 'penting', 'hafalan', 'ujian'];
        $createdTags = [];
        foreach ($tags as $tagName) {
            $createdTags[] = $user->tags()->create(['name' => $tagName]);
        }

        // Buat notes
        $note1 = $user->notes()->create([
            'subject_id' => $createdSubjects[0]->id,
            'title' => 'Konsep Dasar React Hooks (useState & useEffect)',
            'content' => "React Hooks adalah fungsi yang memungkinkan functional components menggunakan state dan fitur lifecycle.\n\n## useState\nDigunakan untuk menyimpan state lokal pada komponen.\n\`\`\`tsx\nconst [count, setCount] = useState<number>(0);\n\`\`\`\n\n## useEffect\nDigunakan untuk menangani side effects.\n\`\`\`tsx\nuseEffect(() => {\n  // run after render\n}, []);\n\`\`\`",
            'summary' => 'React Hooks mempermudah manajemen state dan side-effects tanpa perlu membuat Class Component.',
            'key_points' => "- useState untuk state lokal\n- useEffect untuk side effect & lifecycle\n- Array dependensi [] = hanya berjalan sekali saat mount",
            'is_favorite' => true,
            'understanding_status' => 'UNDERSTOOD',
        ]);

        $note1->tags()->sync([$createdTags[0]->id, $createdTags[2]->id]);

        // Buat flashcard untuk note1
        $user->flashcards()->create([
            'note_id' => $note1->id,
            'question' => 'Apa kegunaan array dependensi kosong [] pada useEffect?',
            'answer' => 'Menandakan efek hanya dijalankan sekali setelah render pertama (saat komponen di-mount).',
            'next_review_at' => now(),
        ]);

        $note2 = $user->notes()->create([
            'subject_id' => $createdSubjects[1]->id,
            'title' => 'Normalisasi Database: 1NF, 2NF, 3NF',
            'content' => "Normalisasi mengurangi redundansi dan meningkatkan integritas data.\n\n## 1NF\nSetiap kolom harus berisi nilai atomik (tidak dapat dibagi lagi).\n\n## 2NF\nHarus memenuhi 1NF dan tidak ada partial dependency.\n\n## 3NF\nHarus memenuhi 2NF dan tidak ada transitive dependency.",
            'summary' => 'Normalisasi menghilangkan redundansi dan mencegah anomali data.',
            'key_points' => "- 1NF: nilai atomik\n- 2NF: hilangkan parsial dependency\n- 3NF: hilangkan transitive dependency",
            'is_favorite' => false,
            'understanding_status' => 'NOT_UNDERSTOOD',
        ]);

        $note2->tags()->sync([$createdTags[1]->id, $createdTags[2]->id, $createdTags[4]->id]);

        $user->flashcards()->create([
            'note_id' => $note2->id,
            'question' => 'Apa syarat utama 3NF?',
            'answer' => 'Harus memenuhi 2NF dan tidak mengandung transitive dependency antara atribut non-key.',
            'next_review_at' => now(),
        ]);

        $this->command->info('Demo user: demo@bukucatatan.id | password: password123');
    }
}
