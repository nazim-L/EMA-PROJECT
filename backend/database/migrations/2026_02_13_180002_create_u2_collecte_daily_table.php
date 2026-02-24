<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('u2_collecte_daily', function (Blueprint $table) {
            $table->id();
            $table->foreignId('unite_id')->constrained('unites')->onDelete('cascade');
            
            // Source Tracking
            $table->enum('source_level', ['centre', 'centre_sr']);
            $table->string('source_table');
            $table->bigInteger('source_id');
            
            // Period Management
            $table->date('date_reference');

            // Data Fields (Mirrored from Daily Interventions)
            $table->integer('nb_reclamations_total')->default(0);
            $table->integer('nb_reclamations_traitees')->default(0);
            $table->integer('nb_reclamations_non_traitees')->default(0);
            $table->string('nature_reclamations')->nullable();
            
            $table->integer('nb_obstructions')->default(0);
            $table->integer('nb_debordements')->default(0);
            $table->integer('nb_obstructions_traitees')->default(0);
            $table->integer('nb_debordements_traitees')->default(0);
            
            $table->integer('nb_interventions_preventives')->default(0);
            $table->integer('nb_interventions_curatives')->default(0);
            
            $table->decimal('volume_collecte_m3', 10, 2)->default(0);
            $table->decimal('dechets_evacues_m3', 10, 2)->default(0);
            $table->decimal('lineaire_reseau_cure_ml', 10, 2)->default(0);
            $table->integer('nb_regards_cures')->default(0);
            $table->integer('nb_avaloirs_cures')->default(0);
            $table->decimal('caniveaux_cures_ml', 10, 2)->default(0);

            // Validation Workflow
            $table->enum('status', ['draft', 'submitted', 'validated', 'rejected', 'signed'])->default('draft');
            $table->foreignId('validated_by')->nullable()->constrained('users')->onDelete('set null');
            $table->timestamp('validated_at')->nullable();
            $table->text('rejection_reason')->nullable();
            $table->text('signature_token')->nullable();

            $table->timestamps();
            
            $table->index(['source_level', 'source_id']);
            $table->index(['unite_id', 'date_reference']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('u2_collecte_daily');
    }
};
