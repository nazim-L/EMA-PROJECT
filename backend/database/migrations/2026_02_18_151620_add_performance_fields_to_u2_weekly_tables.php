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
            if (!Schema::hasColumn('u2_collecte_daily', 'taux_curage')) {
                $table->decimal('taux_curage', 5, 2)->default(0)->after('lineaire_reseau_cure_ml');
            }
        });

        Schema::table('u2_weekly_preventive', function (Blueprint $table) {
            if (!Schema::hasColumn('u2_weekly_preventive', 'realisation')) {
                $table->decimal('realisation', 5, 2)->default(0)->after('nb_avaloirs_cures');
            }
            if (!Schema::hasColumn('u2_weekly_preventive', 'nb_interventions_prevues')) {
                $table->integer('nb_interventions_prevues')->default(0)->after('realisation');
            }
            if (!Schema::hasColumn('u2_weekly_preventive', 'nb_interventions_faites')) {
                $table->integer('nb_interventions_faites')->default(0)->after('nb_interventions_prevues');
            }
        });

        Schema::table('u2_weekly_curative', function (Blueprint $table) {
            if (!Schema::hasColumn('u2_weekly_curative', 'realisation')) {
                $table->decimal('realisation', 5, 2)->default(0)->after('epuisement_eaux_m3');
            }
            if (!Schema::hasColumn('u2_weekly_curative', 'nb_interventions_faites')) {
                $table->integer('nb_interventions_faites')->default(0)->after('realisation');
            }
            if (!Schema::hasColumn('u2_weekly_curative', 'nb_interventions_prevues')) {
                $table->integer('nb_interventions_prevues')->default(0)->after('nb_interventions_faites');
            }
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('u2_collecte_daily', function (Blueprint $table) {
            $table->dropColumn('taux_curage');
        });

        Schema::table('u2_weekly_preventive', function (Blueprint $table) {
            $table->dropColumn(['realisation', 'nb_interventions_prevues', 'nb_interventions_faites']);
        });

        Schema::table('u2_weekly_curative', function (Blueprint $table) {
            $table->dropColumn(['realisation', 'nb_interventions_faites', 'nb_interventions_prevues']);
        });
    }
};
