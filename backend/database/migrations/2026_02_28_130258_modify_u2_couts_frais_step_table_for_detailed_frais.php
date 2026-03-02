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
        Schema::table('u2_couts_frais_step', function (Blueprint $table) {
            // personnel (cadre, maitrise, execution are already there)
            
            // energie
            $table->decimal('energie_facture_da', 15, 2)->default(0)->after('execution_da');
            
            // maintenance
            $table->decimal('pieces_rechanges_da', 15, 2)->default(0)->after('energie_facture_da');
            $table->decimal('petit_equipement_da', 15, 2)->default(0)->after('pieces_rechanges_da');
            $table->decimal('materiel_outillage_da', 15, 2)->default(0)->after('petit_equipement_da');
            $table->decimal('prestations_exterieures_da', 15, 2)->default(0)->after('materiel_outillage_da');
            
            // chimiques
            $table->decimal('produits_chimiques_da', 15, 2)->default(0)->after('prestations_exterieures_da');
            $table->decimal('reactifs_labo_da', 15, 2)->default(0)->after('produits_chimiques_da');
            
            // autres
            $table->decimal('carburants_lubrifiants_da', 15, 2)->default(0)->after('reactifs_labo_da');
            $table->decimal('epi_da', 15, 2)->default(0)->after('carburants_lubrifiants_da');
            $table->decimal('quincaillerie_da', 15, 2)->default(0)->after('epi_da');

            // recalculate total_da
            $table->dropColumn('total_da');
        });

        Schema::table('u2_couts_frais_step', function (Blueprint $table) {
            $table->decimal('total_da', 15, 2)
                  ->virtualAs('cadre_da + maitrise_da + execution_da + energie_facture_da + pieces_rechanges_da + petit_equipement_da + materiel_outillage_da + prestations_exterieures_da + produits_chimiques_da + reactifs_labo_da + carburants_lubrifiants_da + epi_da + quincaillerie_da')
                  ->after('quincaillerie_da');
        });
    }

    public function down(): void
    {
        Schema::table('u2_couts_frais_step', function (Blueprint $table) {
            $table->dropColumn([
                'energie_facture_da',
                'pieces_rechanges_da',
                'petit_equipement_da',
                'materiel_outillage_da',
                'prestations_exterieures_da',
                'produits_chimiques_da',
                'reactifs_labo_da',
                'carburants_lubrifiants_da',
                'epi_da',
                'quincaillerie_da'
            ]);
            
            $table->dropColumn('total_da');
        });

        Schema::table('u2_couts_frais_step', function (Blueprint $table) {
            $table->decimal('total_da', 15, 2)->virtualAs('cost_personnel_da + cost_energy_da + cost_maintenance_da + cost_chemicals_da + cost_other_da');
        });
    }
};
