<?php

namespace App\Http\Controllers;

use App\Models\StudySession;
use App\Models\Subject;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class StudySessionController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $sessions = $request->user()
            ->studySessions()
            ->with('subject:id,name')
            ->orderBy('date', 'desc')
            ->orderBy('start_time', 'desc')
            ->get();

        return response()->json(['data' => $sessions]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'subject_id' => 'nullable|exists:subjects,id',
            'date' => 'required|date',
            'start_time' => 'required|date_format:H:i',
            'duration_minutes' => 'required|integer|min:1|max:1440',
            'status' => 'required|in:planned,completed,missed',
            'notes' => 'nullable|string',
        ]);

        if (!empty($validated['subject_id'])) {
            $subjectOwned = $request->user()->subjects()->where('id', $validated['subject_id'])->exists();
            if (!$subjectOwned) {
                return response()->json(['message' => 'Mata pelajaran tidak valid.'], 403);
            }
        }

        $session = $request->user()->studySessions()->create($validated);
        $session->load('subject:id,name');

        return response()->json([
            'message' => 'Sesi belajar berhasil dibuat',
            'data' => $session,
        ], 201);
    }

    public function show(Request $request, StudySession $studySession): JsonResponse
    {
        $this->authorize('view', $studySession);

        $studySession->load('subject:id,name');

        return response()->json(['data' => $studySession]);
    }

    public function update(Request $request, StudySession $studySession): JsonResponse
    {
        $this->authorize('update', $studySession);

        $validated = $request->validate([
            'title' => 'sometimes|required|string|max:255',
            'subject_id' => 'sometimes|nullable|exists:subjects,id',
            'date' => 'sometimes|required|date',
            'start_time' => 'sometimes|required|date_format:H:i',
            'duration_minutes' => 'sometimes|required|integer|min:1|max:1440',
            'status' => 'sometimes|required|in:planned,completed,missed',
            'notes' => 'nullable|string',
        ]);

        if (array_key_exists('subject_id', $validated) && !empty($validated['subject_id'])) {
            $subjectOwned = $request->user()->subjects()->where('id', $validated['subject_id'])->exists();
            if (!$subjectOwned) {
                return response()->json(['message' => 'Mata pelajaran tidak valid.'], 403);
            }
        }

        $studySession->update($validated);
        $studySession->load('subject:id,name');

        return response()->json([
            'message' => 'Sesi belajar berhasil diperbarui',
            'data' => $studySession,
        ]);
    }

    public function destroy(Request $request, StudySession $studySession): JsonResponse
    {
        $this->authorize('delete', $studySession);

        $studySession->delete();

        return response()->json([
            'message' => 'Sesi belajar berhasil dihapus',
        ]);
    }
}
