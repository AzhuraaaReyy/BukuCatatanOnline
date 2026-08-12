<?php

namespace App\Http\Controllers;

use App\Models\Flashcard;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class ReviewController extends Controller
{
    public function due(Request $request): JsonResponse
    {
        $dueCards = $request->user()
            ->flashcards()
            ->with('note:id,title')
            ->where(function ($q) {
                $q->whereNull('next_review_at')
                    ->orWhere('next_review_at', '<=', now());
            })
            ->get();

        return response()->json(['data' => $dueCards]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'flashcard_id' => 'required|exists:flashcards,id',
            'result' => 'required|in:EASY,HARD,AGAIN',
        ]);

        // Load flashcard scoped to authenticated user to enforce ownership
        $flashcard = $request->user()->flashcards()->findOrFail($validated['flashcard_id']);

        $now = now();
        $daysToAdd = $validated['result'] === 'EASY' ? 3 : ($validated['result'] === 'HARD' ? 1 : 0);
        $nextReview = (clone $now)->addDays($daysToAdd);

        // Record history in reviews table
        $flashcard->reviews()->create([
            'result' => $validated['result'],
            'reviewed_at' => $now,
        ]);

        // Update flashcard timestamps
        $flashcard->update([
            'last_reviewed_at' => $now,
            'next_review_at' => $nextReview,
        ]);

        return response()->json([
            'message' => 'Hasil review berhasil disimpan',
            'data' => $flashcard->fresh('note:id,title'),
        ]);
    }
}
