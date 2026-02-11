<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('daily_interventions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('daily_id')->constrained('centre_commune_daily')->onDelete('cascade');

            // Reclamations
            $table->integer('nb_reclamations_total')->default(0);
            $table->enum('nature_reclamations', ['prive', 'public', 'prive_public'])->nullable();
            $table->integer('nb_reclamations_traitees')->default(0);
            $table->integer('nb_reclamations_non_traitees')->default(0);

            // Incidents
            $table->integer('nb_obstructions')->default(0);
            $table->integer('nb_debordements')->default(0);
            $table->integer('nb_obstructions_traitees')->default(0);
            $table->integer('nb_debordements_traitees')->default(0);

            // Interventions
            $table->integer('nb_interventions_preventives')->default(0);
            $table->integer('nb_interventions_curatives')->default(0);

            // Curage & Exploitation
            $table->decimal('lineaire_gere_km', 10, 2)->default(0);
            $table->decimal('lineaire_reseau_cure_ml', 10, 2)->default(0);
            $table->decimal('taux_curage', 5, 2)->default(0);
            $table->integer('nb_regards_cures')->default(0);
            $table->integer('nb_avaloirs_cures')->default(0);
            $table->decimal('caniveaux_cures_ml', 10, 2)->default(0);
            $table->decimal('volume_collecte_m3', 10, 2)->default(0);
            $table->decimal('dechets_evacues_m3', 10, 2)->default(0);
            $table->decimal('dechets_preventives_m3', 10, 2)->default(0);
            $table->decimal('dechets_curatives_m3', 10, 2)->default(0);

            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('daily_interventions');
    }
};
