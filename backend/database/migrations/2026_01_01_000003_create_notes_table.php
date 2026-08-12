<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('notes', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained('users')->onDelete('cascade');
            $table->foreignId('subject_id')->constrained('subjects')->onDelete('cascade');
            $table->string('title');
            $table->longText('content');
            $table->text('summary')->nullable();
            $table->text('key_points')->nullable();
            $table->boolean('is_favorite')->default(false);
            $table->enum('understanding_status', ['UNDERSTOOD', 'NOT_UNDERSTOOD'])->default('NOT_UNDERSTOOD');
            $table->timestamps();

            $table->index('user_id');
            $table->index('subject_id');
            $table->index('updated_at');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('notes');
    }
};
