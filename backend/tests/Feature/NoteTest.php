<?php

namespace Tests\Feature;

use App\Models\User;
use App\Models\Subject;
use App\Models\Note;
use App\Models\Tag;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class NoteTest extends TestCase
{
    use RefreshDatabase;

    private User $user;
    private Subject $subject;

    protected function setUp(): void
    {
        parent::setUp();

        $this->user = User::factory()->create();
        $this->subject = Subject::create([
            'user_id' => $this->user->id,
            'name' => 'Pemrograman Web',
        ]);
    }

    public function test_user_can_create_a_note(): void
    {
        $response = $this->actingAs($this->user, 'sanctum')
            ->postJson('/api/notes', [
                'subject_id' => $this->subject->id,
                'title' => 'Belajar React Hooks',
                'content' => 'useState dan useEffect adalah hooks dasar.',
                'understanding_status' => 'NOT_UNDERSTOOD',
            ]);

        $response->assertStatus(201)
            ->assertJsonStructure(['message', 'data' => ['id', 'title', 'subject']]);

        $this->assertDatabaseHas('notes', [
            'title' => 'Belajar React Hooks',
            'user_id' => $this->user->id,
        ]);
    }

    public function test_user_can_get_notes_list(): void
    {
        Note::create([
            'user_id' => $this->user->id,
            'subject_id' => $this->subject->id,
            'title' => 'Catatan Pertama',
            'content' => 'Isi catatan pertama',
        ]);

        $response = $this->actingAs($this->user, 'sanctum')
            ->getJson('/api/notes');

        $response->assertStatus(200)
            ->assertJsonStructure(['data']);

        $this->assertCount(1, $response->json('data'));
    }

    public function test_user_can_search_notes_by_title(): void
    {
        Note::create([
            'user_id' => $this->user->id,
            'subject_id' => $this->subject->id,
            'title' => 'Belajar React Hooks',
            'content' => 'Content 1',
        ]);

        Note::create([
            'user_id' => $this->user->id,
            'subject_id' => $this->subject->id,
            'title' => 'SQL Join Query',
            'content' => 'Content 2',
        ]);

        $response = $this->actingAs($this->user, 'sanctum')
            ->getJson('/api/notes?search=react');

        $response->assertStatus(200);
        $data = $response->json('data');

        $this->assertCount(1, $data);
        $this->assertStringContainsStringIgnoringCase('react', strtolower($data[0]['title']));
    }

    public function test_user_can_filter_notes_by_understanding_status(): void
    {
        Note::create([
            'user_id' => $this->user->id,
            'subject_id' => $this->subject->id,
            'title' => 'Catatan Paham',
            'content' => 'Konten 1',
            'understanding_status' => 'UNDERSTOOD',
        ]);

        Note::create([
            'user_id' => $this->user->id,
            'subject_id' => $this->subject->id,
            'title' => 'Catatan Belum Paham',
            'content' => 'Konten 2',
            'understanding_status' => 'NOT_UNDERSTOOD',
        ]);

        $response = $this->actingAs($this->user, 'sanctum')
            ->getJson('/api/notes?understanding_status=NOT_UNDERSTOOD');

        $response->assertStatus(200);
        $data = $response->json('data');

        $this->assertCount(1, $data);
        $this->assertEquals('NOT_UNDERSTOOD', $data[0]['understanding_status']);
    }

    public function test_user_can_toggle_favorite(): void
    {
        $note = Note::create([
            'user_id' => $this->user->id,
            'subject_id' => $this->subject->id,
            'title' => 'Catatan Penting',
            'content' => 'Konten penting',
            'is_favorite' => false,
        ]);

        $response = $this->actingAs($this->user, 'sanctum')
            ->putJson("/api/notes/{$note->id}", [
                'is_favorite' => true,
            ]);

        $response->assertStatus(200);
        $this->assertDatabaseHas('notes', [
            'id' => $note->id,
            'is_favorite' => true,
        ]);
    }

    public function test_user_can_delete_own_note(): void
    {
        $note = Note::create([
            'user_id' => $this->user->id,
            'subject_id' => $this->subject->id,
            'title' => 'Catatan Hapus',
            'content' => 'Akan dihapus',
        ]);

        $response = $this->actingAs($this->user, 'sanctum')
            ->deleteJson("/api/notes/{$note->id}");

        $response->assertStatus(200);
        $this->assertDatabaseMissing('notes', ['id' => $note->id]);
    }

    public function test_unauthenticated_user_cannot_access_notes(): void
    {
        $response = $this->getJson('/api/notes');
        $response->assertStatus(401);
    }

    public function test_note_creation_fails_with_missing_required_fields(): void
    {
        $response = $this->actingAs($this->user, 'sanctum')
            ->postJson('/api/notes', [
                'title' => '',
                'content' => '',
            ]);

        $response->assertStatus(422);
    }
}
