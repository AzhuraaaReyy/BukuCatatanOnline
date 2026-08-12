<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Reminder extends Model
{
    use HasFactory;

    protected $fillable = [
        'note_id',
        'subject_id',
        'title',
        'message',
        'remind_at',
        'repeat',
        'is_active',
    ];

    protected $casts = [
        'is_active' => 'boolean',
        'remind_at' => 'datetime',
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function note()
    {
        return $this->belongsTo(Note::class);
    }

    public function subject()
    {
        return $this->belongsTo(Subject::class);
    }
}
