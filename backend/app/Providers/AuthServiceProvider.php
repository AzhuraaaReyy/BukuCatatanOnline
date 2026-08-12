<?php

namespace App\Providers;

use App\Models\Flashcard;
use App\Models\Note;
use App\Models\Subject;
use App\Models\Tag;
use App\Policies\FlashcardPolicy;
use App\Policies\NotePolicy;
use App\Policies\SubjectPolicy;
use App\Policies\TagPolicy;
use App\Policies\ReminderPolicy;
use App\Policies\StudySessionPolicy;
use Illuminate\Foundation\Support\Providers\AuthServiceProvider as ServiceProvider;

class AuthServiceProvider extends ServiceProvider
{
    /**
     * The model to policy mappings for the application.
     *
     * @var array<class-string, class-string>
     */
    protected $policies = [
        Subject::class => SubjectPolicy::class,
        Note::class => NotePolicy::class,
        Tag::class => TagPolicy::class,
        Flashcard::class => FlashcardPolicy::class,
        \App\Models\Reminder::class => ReminderPolicy::class,
        \App\Models\StudySession::class => StudySessionPolicy::class,
    ];

    /**
     * Register any authentication / authorization services.
     */
    public function boot(): void
    {
        $this->registerPolicies();
    }
}
