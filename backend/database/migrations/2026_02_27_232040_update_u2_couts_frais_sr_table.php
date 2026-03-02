<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('u2_couts_frais_sr', function (Blueprint $table) {
            // Drop old summary columns
            $table->dropColumn(['cost_personnel_da', 'cost_energy_da', 'cost_maintenance_da', 'cost_other_da', 'cadre_da', 'maitrise_da', 'execution_da', 'total_da']);
            
            // Add centre_id to easily filter SRs by centre
            if (!Schema::hasColumn('u2_couts_frais_sr', 'centre_id')) {
                $table->foreignId('centre_id')->nullable()->after('unite_id')->constrained('centres')->onDelete('cascade');
            }

            // 1: Frais du personnel
            $table->decimal('frais_personnel_cadre', 15, 2)->default(0);
            $table->decimal('frais_personnel_maitrise', 15, 2)->default(0);
            $table->decimal('frais_personnel_execution', 15, 2)->default(0);

            // 2: Frais d'énergie
            $table->decimal('frais_energie', 15, 2)->default(0);

            // 3: Frais de maintenance
            $table->decimal('achats_pdr', 15, 2)->default(0);
            $table->decimal('achats_petit_equipement', 15, 2)->default(0);
            $table->decimal('achats_materiels_outillages', 15, 2)->default(0);
            $table->decimal('prestations_exterieures', 15, 2)->default(0);

            // 4: Autres frais
            $table->decimal('carburants_lubrifiants', 15, 2)->default(0);
            $table->decimal('epi', 15, 2)->default(0);
            $table->decimal('quincaillerie', 15, 2)->default(0);
            
            // Total
            $table->decimal('total_general_da', 15, 2)->default(0);
        });
    }

    public function down(): void
    {
        Schema::table('u2_couts_frais_sr', function (Blueprint $table) {
            $table->dropForeign(['centre_id']);
            $table->dropColumn([
                'centre_id',
                'frais_personnel_cadre', 'frais_personnel_maitrise', 'frais_personnel_execution',
                'frais_energie',
                'achats_pdr', 'achats_petit_equipement', 'achats_materiels_outillages', 'prestations_exterieures',
                'carburants_lubrifiants', 'epi', 'quincaillerie',
                'total_general_da'
            ]);
            
            $table->decimal('cost_personnel_da', 15, 2)->default(0);
            $table->decimal('cost_energy_da', 15, 2)->default(0);
            $table->decimal('cost_maintenance_da', 15, 2)->default(0);
            $table->decimal('cost_other_da', 15, 2)->default(0);
            $table->decimal('cadre_da', 15, 2)->default(0);
            $table->decimal('maitrise_da', 15, 2)->default(0);
            $table->decimal('execution_da', 15, 2)->default(0);
            $table->decimal('total_da', 15, 2)->virtualAs('cost_personnel_da + cost_energy_da + cost_maintenance_da + cost_other_da');
        });
    }
};
