<?php

namespace App\Http\Controllers;

use App\Models\Note;
use App\Models\NoteImage;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class NoteImageController extends Controller
{
    public function index(Request $request, Note $note): JsonResponse
    {
        $this->authorize('view', $note);

        $images = $note->images()->orderBy('created_at', 'desc')->get();

        return response()->json(['data' => $images]);
    }

    public function store(Request $request, Note $note): JsonResponse
    {
        $this->authorize('update', $note);

        $validated = $request->validate([
            'image' => 'required|image|mimes:jpeg,jpg,png,webp,gif|max:5120', // max 5MB per file
            'caption' => 'nullable|string|max:255',
        ]);

        $file = $request->file('image');
        $extension = $file->getClientOriginalExtension();
        $filename = 'note-images/' . Str::uuid() . '.' . $extension;

        // Store file to public disk
        Storage::disk('public')->put($filename, file_get_contents($file));

        $noteImage = $note->images()->create([
            'filename' => $filename,
            'original_name' => $file->getClientOriginalName(),
            'caption' => $validated['caption'] ?? null,
            'size' => $file->getSize(),
            'mime_type' => $file->getClientMimeType(),
        ]);

        // Associate authenticated user explicitly to avoid mass-assignment
        $noteImage->user()->associate($request->user());
        $noteImage->save();

        return response()->json([
            'message' => 'Gambar berhasil diunggah',
            'data' => $noteImage,
        ], 201);
    }

    public function update(Request $request, Note $note, NoteImage $image): JsonResponse
    {
        $this->authorize('update', $note);

        if ($image->note_id !== $note->id) {
            return response()->json(['message' => 'Gambar tidak ditemukan pada catatan ini.'], 404);
        }

        $validated = $request->validate([
            'caption' => 'nullable|string|max:255',
        ]);

        $image->caption = $validated['caption'] ?? null;
        $image->save();

        return response()->json([
            'message' => 'Keterangan gambar berhasil diperbarui',
            'data' => $image,
        ]);
    }

    public function destroy(Request $request, Note $note, NoteImage $image): JsonResponse
    {
        $this->authorize('update', $note);

        if ($image->note_id !== $note->id) {
            return response()->json(['message' => 'Gambar tidak ditemukan pada catatan ini.'], 404);
        }

        // Delete from storage
        Storage::disk('public')->delete($image->filename);

        // Delete from database
        $image->delete();

        return response()->json([
            'message' => 'Gambar berhasil dihapus',
        ]);
    }
}
