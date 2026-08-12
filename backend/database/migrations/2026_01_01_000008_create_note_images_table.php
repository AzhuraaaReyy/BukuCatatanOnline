<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('note_images', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->foreignId('note_id')->constrained()->cascadeOnDelete();
            $table->string('filename');           // stored path: note-images/{uuid}.ext
            $table->string('original_name');      // original filename from user
            $table->string('caption')->nullable(); // optional caption/title
            $table->unsignedBigInteger('size');   // file size in bytes
            $table->string('mime_type');          // image/jpeg, image/png, etc.
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('note_images');
    }
};
