<?php

namespace Tests\Feature;

use App\Models\User;
use App\Models\Subject;
use App\Models\Note;
use App\Models\Flashcard;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class SecurityOwnershipTest extends TestCase
{
    use RefreshDatabase;

    public function test_user_a_cannot_view_user_b_note(): void
    {
        $userA = User::factory()->create();
        $userB = User::factory()->create();

        $subjectB = Subject::create([
            'user_id' => $userB->id,
            'name' => 'Subject User B',
        ]);

        $noteB = Note::create([
            'user_id' => $userB->id,
            'subject_id' => $subjectB->id,
            'title' => 'Catatan Rahasia User B',
            'content' => 'Data sensitif User B',
        ]);

        // User A mencoba mengakses Note B
        $response = $this->actingAs($userA, 'sanctum')
            ->getJson("/api/notes/{$noteB->id}");

        $response->assertStatus(403);
    }

    public function test_user_a_cannot_update_user_b_subject(): void
    {
        $userA = User::factory()->create();
        $userB = User::factory()->create();

        $subjectB = Subject::create([
            'user_id' => $userB->id,
            'name' => 'Subject Asli B',
        ]);

        $response = $this->actingAs($userA, 'sanctum')
            ->putJson("/api/subjects/{$subjectB->id}", [
                'name' => 'Subject Diubah User A',
            ]);

        $response->assertStatus(403);
        $this->assertDatabaseHas('subjects', ['name' => 'Subject Asli B']);
    }

    public function test_user_cannot_pass_fake_user_id_in_payload(): void
    {
        $userA = User::factory()->create();
        $userB = User::factory()->create();

        $subjectA = Subject::create([
            'user_id' => $userA->id,
            'name' => 'Subject A',
        ]);

        // Request mengirim user_id = userB->id
        $response = $this->actingAs($userA, 'sanctum')
            ->postJson('/api/notes', [
                'user_id' => $userB->id,
                'subject_id' => $subjectA->id,
                'title' => 'Manipulasi User ID',
                'content' => 'Content note',
            ]);

        $response->assertStatus(201);
        // Dipastikan catatan milik userA (authenticated user), BUKAN userB
        $this->assertDatabaseHas('notes', [
            'title' => 'Manipulasi User ID',
            'user_id' => $userA->id,
        ]);
    }
}
