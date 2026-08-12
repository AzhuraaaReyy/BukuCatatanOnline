<?php

namespace App\Http\Controllers;

use App\Models\Subject;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class SubjectController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $subjects = $request->user()
            ->subjects()
            ->withCount('notes')
            ->orderBy('name')
            ->get();

        return response()->json(['data' => $subjects]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => 'required|string|max:100',
            'description' => 'nullable|string',
        ]);

        $subject = $request->user()->subjects()->create($validated);

        return response()->json([
            'message' => 'Mata pelajaran berhasil ditambahkan',
            'data' => $subject,
        ], 201);
    }

    public function show(Request $request, Subject $subject): JsonResponse
    {
        $this->authorize('view', $subject);

        return response()->json([
            'data' => $subject->loadCount('notes'),
        ]);
    }

    public function update(Request $request, Subject $subject): JsonResponse
    {
        $this->authorize('update', $subject);

        $validated = $request->validate([
            'name' => 'required|string|max:100',
            'description' => 'nullable|string',
        ]);

        $subject->update($validated);

        return response()->json([
            'message' => 'Mata pelajaran berhasil diperbarui',
            'data' => $subject,
        ]);
    }

    public function destroy(Request $request, Subject $subject): JsonResponse
    {
        $this->authorize('delete', $subject);

        $subject->delete();

        return response()->json([
            'message' => 'Mata pelajaran berhasil dihapus',
        ]);
    }
}
