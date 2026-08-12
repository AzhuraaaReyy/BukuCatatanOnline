<?php

namespace App\Http\Controllers;

use App\Models\Flashcard;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class FlashcardController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = $request->user()->flashcards()->with('note:id,title');

        if ($request->filled('note_id')) {
            $query->where('note_id', $request->input('note_id'));
        }

        $flashcards = $query->orderBy('created_at', 'desc')->get();

        return response()->json(['data' => $flashcards]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'note_id' => 'required|exists:notes,id',
            'question' => 'required|string',
            'answer' => 'required|string',
        ]);

        $noteOwned = $request->user()->notes()->where('id', $validated['note_id'])->exists();
        if (!$noteOwned) {
            return response()->json(['message' => 'Catatan tidak valid.'], 403);
        }

        // sanitize question/answer to reduce XSS risk
        $validated['question'] = strip_tags($validated['question']);
        $validated['answer'] = strip_tags($validated['answer']);

        $flashcard = $request->user()->flashcards()->create([
            'note_id' => $validated['note_id'],
            'question' => $validated['question'],
            'answer' => $validated['answer'],
            'next_review_at' => now(), // Ready for immediate initial review
        ]);

        return response()->json([
            'message' => 'Flashcard berhasil dibuat',
            'data' => $flashcard->load('note:id,title'),
        ], 201);
    }

    public function show(Request $request, Flashcard $flashcard): JsonResponse
    {
        $this->authorize('view', $flashcard);

        return response()->json([
            'data' => $flashcard->load('note:id,title'),
        ]);
    }

    public function update(Request $request, Flashcard $flashcard): JsonResponse
    {
        $this->authorize('update', $flashcard);

        $validated = $request->validate([
            'question' => 'sometimes|required|string',
            'answer' => 'sometimes|required|string',
        ]);

        // sanitize text fields
        if (isset($validated['question'])) {
            $validated['question'] = strip_tags($validated['question']);
        }
        if (isset($validated['answer'])) {
            $validated['answer'] = strip_tags($validated['answer']);
        }

        $flashcard->update($validated);

        return response()->json([
            'message' => 'Flashcard berhasil diperbarui',
            'data' => $flashcard->load('note:id,title'),
        ]);
    }

    public function destroy(Request $request, Flashcard $flashcard): JsonResponse
    {
        $this->authorize('delete', $flashcard);

        $flashcard->delete();

        return response()->json([
            'message' => 'Flashcard berhasil dihapus',
        ]);
    }
}
