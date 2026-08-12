<?php

namespace App\Http\Controllers;

use App\Models\Tag;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class TagController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $tags = $request->user()
            ->tags()
            ->withCount('notes')
            ->orderBy('name')
            ->get();

        return response()->json(['data' => $tags]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => 'required|string|max:50',
        ]);

        $cleanName = strtolower(trim(ltrim($validated['name'], '#')));

        // sanitize tag name
        $cleanName = strip_tags($cleanName);

        $tag = $request->user()->tags()->firstOrCreate(['name' => $cleanName]);

        return response()->json([
            'message' => 'Tag berhasil dibuat',
            'data' => $tag,
        ], 201);
    }

    public function destroy(Request $request, Tag $tag): JsonResponse
    {
        $this->authorize('delete', $tag);

        $tag->delete();

        return response()->json([
            'message' => 'Tag berhasil dihapus',
        ]);
    }
}
