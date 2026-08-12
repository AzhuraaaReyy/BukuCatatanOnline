<?php

namespace App\Http\Controllers;

use App\Models\Reminder;
use App\Models\Note;
use App\Models\Subject;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class ReminderController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $reminders = $request->user()
            ->reminders()
            ->with(['note:id,title', 'subject:id,name'])
            ->orderBy('remind_at', 'asc')
            ->get();

        return response()->json(['data' => $reminders]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'message' => 'nullable|string|max:500',
            'remind_at' => 'required|date',
            'repeat' => 'required|in:none,daily,weekly',
            'is_active' => 'required|boolean',
            'note_id' => 'nullable|exists:notes,id',
            'subject_id' => 'nullable|exists:subjects,id',
        ]);

        if (!empty($validated['note_id'])) {
            $noteOwned = $request->user()->notes()->where('id', $validated['note_id'])->exists();
            if (!$noteOwned) {
                return response()->json(['message' => 'Catatan tidak valid.'], 403);
            }
        }

        if (!empty($validated['subject_id'])) {
            $subjectOwned = $request->user()->subjects()->where('id', $validated['subject_id'])->exists();
            if (!$subjectOwned) {
                return response()->json(['message' => 'Mata pelajaran tidak valid.'], 403);
            }
        }

        $reminder = $request->user()->reminders()->create($validated);
        $reminder->load(['note:id,title', 'subject:id,name']);

        return response()->json([
            'message' => 'Reminder berhasil dibuat',
            'data' => $reminder,
        ], 201);
    }

    public function show(Request $request, Reminder $reminder): JsonResponse
    {
        $this->authorize('view', $reminder);

        $reminder->load(['note:id,title', 'subject:id,name']);

        return response()->json(['data' => $reminder]);
    }

    public function update(Request $request, Reminder $reminder): JsonResponse
    {
        $this->authorize('update', $reminder);

        $validated = $request->validate([
            'title' => 'sometimes|required|string|max:255',
            'message' => 'nullable|string|max:500',
            'remind_at' => 'sometimes|required|date',
            'repeat' => 'sometimes|required|in:none,daily,weekly',
            'is_active' => 'sometimes|required|boolean',
            'note_id' => 'nullable|exists:notes,id',
            'subject_id' => 'nullable|exists:subjects,id',
        ]);

        if (array_key_exists('note_id', $validated) && !empty($validated['note_id'])) {
            $noteOwned = $request->user()->notes()->where('id', $validated['note_id'])->exists();
            if (!$noteOwned) {
                return response()->json(['message' => 'Catatan tidak valid.'], 403);
            }
        }

        if (array_key_exists('subject_id', $validated) && !empty($validated['subject_id'])) {
            $subjectOwned = $request->user()->subjects()->where('id', $validated['subject_id'])->exists();
            if (!$subjectOwned) {
                return response()->json(['message' => 'Mata pelajaran tidak valid.'], 403);
            }
        }

        $reminder->update($validated);
        $reminder->load(['note:id,title', 'subject:id,name']);

        return response()->json([
            'message' => 'Reminder berhasil diperbarui',
            'data' => $reminder,
        ]);
    }

    public function destroy(Request $request, Reminder $reminder): JsonResponse
    {
        $this->authorize('delete', $reminder);

        $reminder->delete();

        return response()->json([
            'message' => 'Reminder berhasil dihapus',
        ]);
    }
}
