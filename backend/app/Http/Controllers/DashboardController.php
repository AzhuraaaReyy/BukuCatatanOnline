<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class DashboardController extends Controller
{
    public function stats(Request $request): JsonResponse
    {
        $user = $request->user();

        $totalSubjects = $user->subjects()->count();
        $totalNotes = $user->notes()->count();
        $totalFlashcards = $user->flashcards()->count();
        $notesNotUnderstood = $user->notes()->where('understanding_status', 'NOT_UNDERSTOOD')->count();
        $reviewedFlashcardsCount = $user->flashcards()->whereNotNull('last_reviewed_at')->count();
        $flashcardsDue = $user->flashcards()
            ->where(function ($q) {
                $q->whereNull('next_review_at')
                    ->orWhere('next_review_at', '<=', now());
            })
            ->count();

        return response()->json([
            'data' => [
                'total_subjects' => $totalSubjects,
                'total_notes' => $totalNotes,
                'total_flashcards' => $totalFlashcards,
                'notes_not_understood' => $notesNotUnderstood,
                'reviewed_flashcards_count' => $reviewedFlashcardsCount,
                'flashcards_due' => $flashcardsDue,
                'streak_days' => 0,
            ]
        ]);
    }
}
