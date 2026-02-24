<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('u2_points_noirs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('unite_id')->constrained('unites')->onDelete('cascade');
            
            // Source Tracking
            $table->enum('source_level', ['centre', 'centre_sr']);
            $table->string('source_table');
            $table->bigInteger('source_id');
            
            // Data Fields
            $table->string('commune')->nullable();
            $table->string('agglomeration')->nullable();
            $table->string('adresse')->nullable();
            $table->decimal('latitude', 10, 8)->nullable();
            $table->decimal('longitude', 11, 8)->nullable();
            
            $table->integer('nb_points_noirs')->default(1);
            $table->string('nature')->nullable();
            $table->date('date_debut')->nullable();
            $table->string('frequence')->nullable();
            $table->string('impact')->nullable();
            $table->text('action_entreprise')->nullable();
            $table->text('action_a_entreprendre')->nullable();
            $table->decimal('estimation_cout_ht', 15, 2)->nullable();

            // Validation Workflow
            $table->enum('status', ['draft', 'submitted', 'validated', 'rejected', 'signed'])->default('draft');
            $table->foreignId('validated_by')->nullable()->constrained('users')->onDelete('set null');
            $table->timestamp('validated_at')->nullable();
            $table->text('signature_token')->nullable();

            $table->timestamps();
            
            $table->index(['source_level', 'source_id']);
            $table->index(['unite_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('u2_points_noirs');
    }
};
