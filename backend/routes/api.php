<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\SubjectController;
use App\Http\Controllers\NoteController;
use App\Http\Controllers\TagController;
use App\Http\Controllers\FlashcardController;
use App\Http\Controllers\ReviewController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\NoteImageController;
use App\Http\Controllers\StudySessionController;
use App\Http\Controllers\ReminderController;

/*
|--------------------------------------------------------------------------
| API Routes — Buku Catatan Online
|--------------------------------------------------------------------------
*/

// Public Authentication Routes (with Rate Limiting 10 attempts / minute)
Route::middleware('throttle:10,1')->group(function () {
    Route::post('/register', [AuthController::class, 'register']);
    Route::post('/login', [AuthController::class, 'login']);
});

// Private Authenticated Routes (Sanctum Protected)
Route::middleware('auth:sanctum')->group(function () {
    // Auth User Profile & Logout
    Route::get('/me', [AuthController::class, 'me']);
    Route::post('/logout', [AuthController::class, 'logout']);

    // Dashboard & Stats
    Route::get('/dashboard/stats', [DashboardController::class, 'stats']);

    // Subjects Resource
    Route::apiResource('subjects', SubjectController::class);

    // Notes Resource
    Route::apiResource('notes', NoteController::class);

    // Note Images Resource
    Route::apiResource('notes.images', NoteImageController::class)->only(['index', 'store', 'update', 'destroy']);

    // Tags Resource
    Route::get('/tags', [TagController::class, 'index']);
    Route::post('/tags', [TagController::class, 'store']);
    Route::delete('/tags/{tag}', [TagController::class, 'destroy']);

    // Flashcards Resource
    Route::apiResource('flashcards', FlashcardController::class);

    // Study Sessions Resource
    Route::apiResource('study-sessions', StudySessionController::class);

    // Reminders Resource
    Route::apiResource('reminders', ReminderController::class);

    // Reviews Endpoint
    Route::get('/reviews/due', [ReviewController::class, 'due']);
    // Sensitive write endpoints should be rate-limited
    Route::post('/reviews', [ReviewController::class, 'store'])->middleware('throttle:30,1');

    // Throttle note creation and image uploads to reduce abuse
    Route::post('/notes', [NoteController::class, 'store'])->middleware('throttle:30,1');
    Route::post('/notes/{note}/images', [NoteImageController::class, 'store'])->middleware('throttle:10,1');
});
