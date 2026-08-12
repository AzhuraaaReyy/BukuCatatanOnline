<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('flashcards', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained('users')->onDelete('cascade');
            $table->foreignId('note_id')->constrained('notes')->onDelete('cascade');
            $table->text('question');
            $table->text('answer');
            $table->dateTime('next_review_at')->nullable();
            $table->dateTime('last_reviewed_at')->nullable();
            $table->timestamps();

            $table->index('user_id');
            $table->index('note_id');
            $table->index('next_review_at');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('flashcards');
    }
};
