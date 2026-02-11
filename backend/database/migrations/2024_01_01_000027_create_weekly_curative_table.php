<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('weekly_curative', function (Blueprint $table) {
            $table->id();
            $table->foreignId('weekly_id')->constrained('centre_weekly')->onDelete('cascade');
            
            $table->string('wilaya_code')->nullable();
            $table->string('wilaya_name')->nullable();
            $table->integer('nb_communes')->default(0);

            $table->text('nature_incident')->nullable();
            $table->text('mesures_prises')->nullable();

            // Aggregated Performance Fields (Read-Only)
            $table->integer('nb_reclamations_total')->default(0);
            $table->integer('nb_reclamations_traitees')->default(0);
            $table->integer('nb_obstructions')->default(0);
            $table->integer('nb_obstructions_traitees')->default(0);
            $table->integer('nb_debordements')->default(0);
            $table->integer('nb_debordements_traitees')->default(0);
            $table->integer('nb_interventions_curatives')->default(0);
            
            $table->decimal('dechets_evacues_m3', 10, 2)->default(0);
            $table->decimal('epuisement_eaux_m3', 10, 2)->default(0);
            
            $table->integer('nb_cadres')->default(0);
            $table->integer('nb_agents')->default(0);
            $table->json('moyens_materiels')->nullable();

            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('weekly_curative');
    }
};
