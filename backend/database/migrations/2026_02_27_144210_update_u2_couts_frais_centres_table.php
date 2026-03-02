<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('u2_couts_frais_centres', function (Blueprint $table) {
            // Drop old columns if they exist (to clean up)
            $table->dropColumn(['date_reference', 'total_da']); // total_da was virtual, better to recalculate or keep simple
            
            // Add Period if missing
            if (!Schema::hasColumn('u2_couts_frais_centres', 'month')) {
                $table->integer('month')->after('centre_id');
            }
            if (!Schema::hasColumn('u2_couts_frais_centres', 'year')) {
                $table->integer('year')->after('month');
            }

            // 1. Personnel Details
            if (!Schema::hasColumn('u2_couts_frais_centres', 'frais_personnel_cadre')) {
                $table->decimal('frais_personnel_cadre', 15, 2)->default(0);
                $table->decimal('frais_personnel_maitrise', 15, 2)->default(0);
                $table->decimal('frais_personnel_execution', 15, 2)->default(0);
            }

            // 2. Maintenance Details
            if (!Schema::hasColumn('u2_couts_frais_centres', 'achats_materiels_materiaux')) {
                $table->decimal('achats_materiels_materiaux', 15, 2)->default(0);
            }
            if (!Schema::hasColumn('u2_couts_frais_centres', 'achats_pdr')) {
                $table->decimal('achats_pdr', 15, 2)->default(0);
            }
            if (!Schema::hasColumn('u2_couts_frais_centres', 'achats_outillages')) {
                $table->decimal('achats_outillages', 15, 2)->default(0);
            }
            if (!Schema::hasColumn('u2_couts_frais_centres', 'prestations_exterieures')) {
                $table->decimal('prestations_exterieures', 15, 2)->default(0);
            }

            // 3. Other Costs Details
            if (!Schema::hasColumn('u2_couts_frais_centres', 'carburants_lubrifiants')) {
                $table->decimal('carburants_lubrifiants', 15, 2)->default(0);
            }
            if (!Schema::hasColumn('u2_couts_frais_centres', 'epi')) {
                $table->decimal('epi', 15, 2)->default(0);
            }
            if (!Schema::hasColumn('u2_couts_frais_centres', 'location_sous_traitance')) {
                $table->decimal('location_sous_traitance', 15, 2)->default(0);
            }
            if (!Schema::hasColumn('u2_couts_frais_centres', 'quincaillerie')) {
                $table->decimal('quincaillerie', 15, 2)->default(0);
            }
            
            // Total (calculated field or manual)
            if (!Schema::hasColumn('u2_couts_frais_centres', 'total_general_da')) {
                $table->decimal('total_general_da', 15, 2)->default(0);
            }

            // Indexes
            $sm = Schema::getConnection()->getDoctrineSchemaManager();
            $indexesFound = $sm->listTableIndexes('u2_couts_frais_centres');

            if (!array_key_exists('u2_couts_frais_centres_unite_id_year_month_index', $indexesFound)) {
                $table->index(['unite_id', 'year', 'month']);
            }
            if (!array_key_exists('u2_couts_unique_period', $indexesFound)) {
                $table->unique(['unite_id', 'centre_id', 'year', 'month'], 'u2_couts_unique_period');
            }
        });
    }

    public function down(): void
    {
        Schema::table('u2_couts_frais_centres', function (Blueprint $table) {
            $table->dropColumn([
                'month', 'year',
                'frais_personnel_cadre', 'frais_personnel_maitrise', 'frais_personnel_execution',
                'achats_materiels_materiaux', 'achats_pdr', 'achats_outillages', 'prestations_exterieures',
                'carburants_lubrifiants', 'epi', 'location_sous_traitance', 'quincaillerie',
                'total_general_da'
            ]);
            $table->date('date_reference')->nullable();
        });
    }
};
