<?php

namespace App\Policies;

use App\Models\NoteImage;
use App\Models\User;
use App\Models\Note;

class NoteImagePolicy
{
    /**
     * User dapat melihat gambar jika dia pemilik catatan.
     */
    public function viewAny(User $user, Note $note): bool
    {
        return $note->user_id === $user->id;
    }

    /**
     * User dapat mengupload gambar ke catatan miliknya.
     */
    public function create(User $user, Note $note): bool
    {
        return $note->user_id === $user->id;
    }

    /**
     * User dapat menghapus gambar miliknya sendiri.
     */
    public function delete(User $user, NoteImage $noteImage): bool
    {
        return $noteImage->user_id === $user->id;
    }
}
