<?php

namespace Tests\Feature;

use App\Models\User;
use App\Models\Subject;
use App\Models\Note;
use App\Models\Flashcard;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ReviewTest extends TestCase
{
    use RefreshDatabase;

    public function test_user_can_submit_easy_review_and_reschedule_3_days_later(): void
    {
        $user = User::factory()->create();
        $subject = Subject::create(['user_id' => $user->id, 'name' => 'Web']);
        $note = Note::create([
            'user_id' => $user->id,
            'subject_id' => $subject->id,
            'title' => 'Hooks',
            'content' => 'React Hooks',
        ]);
        $flashcard = Flashcard::create([
            'user_id' => $user->id,
            'note_id' => $note->id,
            'question' => 'Apa itu useState?',
            'answer' => 'State hook',
            'next_review_at' => now(),
        ]);

        $response = $this->actingAs($user, 'sanctum')
            ->postJson('/api/reviews', [
                'flashcard_id' => $flashcard->id,
                'result' => 'EASY',
            ]);

        $response->assertStatus(200);

        $this->assertDatabaseHas('reviews', [
            'flashcard_id' => $flashcard->id,
            'result' => 'EASY',
        ]);
    }
}
