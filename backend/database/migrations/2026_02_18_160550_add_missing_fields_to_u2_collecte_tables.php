<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('u2_collecte_daily', function (Blueprint $table) {
            $table->decimal('lineaire_gere_km', 10, 2)->default(0)->after('caniveaux_cures_ml');
            $table->decimal('dechets_preventives_m3', 10, 2)->default(0)->after('lineaire_gere_km');
            $table->decimal('dechets_curatives_m3', 10, 2)->default(0)->after('dechets_preventives_m3');
        });

        Schema::table('u2_collecte_statique', function (Blueprint $table) {
            $table->integer('population_totale')->unsigned()->default(0)->after('population_raccordee');
            $table->decimal('taux_raccordement', 5, 2)->default(0)->after('population_totale');
        });
    }

    public function down(): void
    {
        Schema::table('u2_collecte_daily', function (Blueprint $table) {
            $table->dropColumn(['lineaire_gere_km', 'dechets_preventives_m3', 'dechets_curatives_m3']);
        });

        Schema::table('u2_collecte_statique', function (Blueprint $table) {
            $table->dropColumn(['population_totale', 'taux_raccordement']);
        });
    }
};
