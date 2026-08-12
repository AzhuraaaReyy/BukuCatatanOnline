<?php

namespace Tests\Feature;

use App\Models\Reminder;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class SecurityTest extends TestCase
{
    use RefreshDatabase;

    public function test_private_route_requires_auth()
    {
        $response = $this->getJson('/api/me');
        $response->assertStatus(401);
    }

    public function test_ownership_protection_for_reminder()
    {
        $userA = User::factory()->create();
        $userB = User::factory()->create();

        $reminder = $userA->reminders()->create([
            'title' => 'R',
            'message' => 'm',
            'remind_at' => now()->toDateTimeString(),
            'repeat' => 'none',
            'is_active' => true,
        ]);

        $this->actingAs($userB, 'sanctum');
        $res = $this->getJson("/api/reminders/{$reminder->id}");
        $res->assertStatus(403);
    }

    public function test_xss_sanitization_on_note_create()
    {
        $user = User::factory()->create();
        $this->actingAs($user, 'sanctum');

        $payload = [
            'subject_id' => $user->subjects()->create(['name' => 's'])->id,
            'title' => 'XSS',
            'content' => '<script>alert(1)</script>hello',
        ];

        $res = $this->postJson('/api/notes', $payload);
        $res->assertStatus(201);
        $res->assertJsonPath('data.content', function ($value) {
            return strpos($value, '<script') === false;
        });
    }
}
