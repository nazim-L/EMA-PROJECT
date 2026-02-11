<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('centre_commune_daily', function (Blueprint $table) {
            $table->id();
            $table->foreignId('centre_id')->constrained('centres')->onDelete('cascade');
            $table->foreignId('commune_id')->constrained('communes')->onDelete('cascade');
            $table->date('date');
            
            // Workflow fields requested by user
            $table->enum('status', ['draft', 'submitted', 'validated', 'rejected'])->default('draft');
            $table->boolean('is_locked')->default(false);
            $table->foreignId('created_by')->constrained('users'); // Creator
            $table->foreignId('validated_by')->nullable()->constrained('users'); // Validator

            $table->timestamps();
            
            $table->unique(['centre_id', 'commune_id', 'date']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('centre_commune_daily');
    }
};
