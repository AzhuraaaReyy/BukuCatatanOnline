<?php

namespace App\Http\Controllers;

use App\Models\Note;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class NoteController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = $request->user()->notes()->with(['subject', 'tags'])->withCount('flashcards');

        if ($request->filled('search')) {
            $q = $request->input('search');
            $query->where(function ($sub) use ($q) {
                $sub->where('title', 'like', "%{$q}%")
                    ->orWhere('content', 'like', "%{$q}%")
                    ->orWhere('summary', 'like', "%{$q}%");
            });
        }

        if ($request->filled('subject_id')) {
            $query->where('subject_id', $request->input('subject_id'));
        }

        if ($request->filled('tag_id')) {
            $query->whereHas('tags', function ($t) use ($request) {
                $t->where('tags.id', $request->input('tag_id'));
            });
        }

        if ($request->has('is_favorite')) {
            $query->where('is_favorite', filter_var($request->input('is_favorite'), FILTER_VALIDATE_BOOLEAN));
        }

        if ($request->filled('understanding_status')) {
            $query->where('understanding_status', $request->input('understanding_status'));
        }

        $notes = $query->orderBy('updated_at', 'desc')->get();

        return response()->json(['data' => $notes]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'subject_id' => 'required|exists:subjects,id',
            'title' => 'required|string|max:255',
            'content' => 'required|string',
            'summary' => 'nullable|string',
            'key_points' => 'nullable|string',
            'is_favorite' => 'boolean',
            'understanding_status' => 'in:UNDERSTOOD,NOT_UNDERSTOOD',
            'tags' => 'array',
            'tags.*' => 'exists:tags,id',
        ]);

        // Verifikasi bahwa subject_id memang milik user yang sedang login
        $subjectOwned = $request->user()->subjects()->where('id', $validated['subject_id'])->exists();
        if (!$subjectOwned) {
            return response()->json(['message' => 'Mata pelajaran tidak valid.'], 403);
        }

        // sanitize user-provided text fields to reduce XSS risk
        $validated['content'] = strip_tags($validated['content']);
        $validated['summary'] = isset($validated['summary']) ? strip_tags($validated['summary']) : null;
        $validated['key_points'] = isset($validated['key_points']) ? strip_tags($validated['key_points']) : null;

        $note = $request->user()->notes()->create([
            'subject_id' => $validated['subject_id'],
            'title' => $validated['title'],
            'content' => $validated['content'],
            'summary' => $validated['summary'] ?? null,
            'key_points' => $validated['key_points'] ?? null,
            'is_favorite' => $validated['is_favorite'] ?? false,
            'understanding_status' => $validated['understanding_status'] ?? 'NOT_UNDERSTOOD',
        ]);

        if (!empty($validated['tags'])) {
            $note->tags()->sync($validated['tags']);
        }

        return response()->json([
            'message' => 'Catatan berhasil dibuat',
            'data' => $note->load(['subject', 'tags']),
        ], 201);
    }

    public function show(Request $request, Note $note): JsonResponse
    {
        $this->authorize('view', $note);

        return response()->json([
            'data' => $note->load(['subject', 'tags'])->loadCount('flashcards'),
        ]);
    }

    public function update(Request $request, Note $note): JsonResponse
    {
        $this->authorize('update', $note);

        $validated = $request->validate([
            'subject_id' => 'sometimes|required|exists:subjects,id',
            'title' => 'sometimes|required|string|max:255',
            'content' => 'sometimes|required|string',
            'summary' => 'nullable|string',
            'key_points' => 'nullable|string',
            'is_favorite' => 'boolean',
            'understanding_status' => 'in:UNDERSTOOD,NOT_UNDERSTOOD',
            'tags' => 'array',
            'tags.*' => 'exists:tags,id',
        ]);

        if (isset($validated['subject_id'])) {
            $subjectOwned = $request->user()->subjects()->where('id', $validated['subject_id'])->exists();
            if (!$subjectOwned) {
                return response()->json(['message' => 'Mata pelajaran tidak valid.'], 403);
            }
        }

        // sanitize text inputs when present
        if (isset($validated['content'])) {
            $validated['content'] = strip_tags($validated['content']);
        }
        if (array_key_exists('summary', $validated) && $validated['summary'] !== null) {
            $validated['summary'] = strip_tags($validated['summary']);
        }
        if (array_key_exists('key_points', $validated) && $validated['key_points'] !== null) {
            $validated['key_points'] = strip_tags($validated['key_points']);
        }

        $note->update($validated);

        if (isset($validated['tags'])) {
            $note->tags()->sync($validated['tags']);
        }

        return response()->json([
            'message' => 'Catatan berhasil diperbarui',
            'data' => $note->load(['subject', 'tags']),
        ]);
    }

    public function destroy(Request $request, Note $note): JsonResponse
    {
        $this->authorize('delete', $note);

        $note->delete();

        return response()->json([
            'message' => 'Catatan berhasil dihapus',
        ]);
    }
}
