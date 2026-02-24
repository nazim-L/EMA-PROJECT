<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('u2_collecte_statique', function (Blueprint $table) {
            $table->id();
            $table->foreignId('unite_id')->constrained('unites')->onDelete('cascade');
            
            // Source Tracking
            $table->enum('source_level', ['centre', 'centre_sr']);
            $table->string('source_table');
            $table->bigInteger('source_id');
            
            // Period Management
            $table->integer('month')->nullable();
            $table->year('year')->nullable();

            // Data Fields (Mirrored from Level 1)
            $table->integer('population_raccordee')->unsigned()->default(0);
            $table->integer('nombre_abonnes')->unsigned()->default(0);
            $table->integer('nombre_regards')->unsigned()->default(0);
            $table->integer('nombre_avaloirs')->unsigned()->default(0);
            $table->integer('nombre_fosses')->unsigned()->default(0);
            $table->integer('nombre_fosses_septiques')->unsigned()->default(0);
            $table->integer('nombre_dvo')->unsigned()->default(0);
            $table->decimal('longueur_canalisations_visitable', 10, 2)->default(0);
            $table->decimal('longueur_canalisations_non_visitable', 10, 2)->default(0);
            $table->decimal('lineaire_gere_km', 10, 2)->default(0);

            // Validation Workflow
            $table->enum('status', ['draft', 'submitted', 'validated', 'rejected', 'signed'])->default('draft');
            $table->foreignId('validated_by')->nullable()->constrained('users')->onDelete('set null');
            $table->timestamp('validated_at')->nullable();
            $table->text('rejection_reason')->nullable();
            $table->text('signature_token')->nullable();

            $table->timestamps();
            
            $table->index(['source_level', 'source_id']);
            $table->index(['unite_id', 'year', 'month']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('u2_collecte_statique');
    }
};
