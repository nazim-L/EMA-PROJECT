<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('u2_sr_highlights', function (Blueprint $table) {
            $table->id();
            $table->foreignId('unite_id')->constrained('unites')->onDelete('cascade');
            
            // Source Identification
            $table->bigInteger('source_id');
            $table->integer('month');
            $table->year('year');

            // Data Fields
            $table->json('sr_transferees')->nullable();
            $table->json('sr_declassees')->nullable();
            $table->json('sr_delocalisees')->nullable();
            $table->json('rehabilitation_data')->nullable(); // {sr_name, organism, status}

            // Validation Workflow
            $table->enum('status', ['draft', 'submitted', 'validated', 'rejected', 'signed'])->default('draft');
            $table->foreignId('validated_by')->nullable()->constrained('users')->onDelete('set null');
            $table->timestamp('validated_at')->nullable();
            $table->text('signature_token')->nullable();

            $table->timestamps();
            
            $table->index(['unite_id', 'year', 'month']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('u2_sr_highlights');
    }
};
