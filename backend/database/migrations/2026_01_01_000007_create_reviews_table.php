<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('reviews', function (Blueprint $table) {
            $table->id();
            $table->foreignId('flashcard_id')->constrained('flashcards')->onDelete('cascade');
            $table->enum('result', ['EASY', 'HARD']);
            $table->dateTime('reviewed_at');
            $table->timestamps();

            $table->index('flashcard_id');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('reviews');
    }
};
