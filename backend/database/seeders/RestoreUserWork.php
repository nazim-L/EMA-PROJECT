<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Commune;
use App\Models\Centre;
use App\Models\CentreCommuneDaily;
use App\Models\DailyInterventions;
use App\Models\DailyTravaux;
use App\Models\DailyFrais;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;

class RestoreUserWork extends Seeder
{
    public function run()
    {
        $date = Carbon::today()->format('Y-m-d');
        $centre = Centre::first(); // Assuming Centre 1
        
        $commune = Commune::firstOrCreate(
            ['name' => 'Gue de Constantine', 'code' => 'COM_GUE_CONSTANTINE'],
            ['centre_id' => $centre->id]
        );

        // 1. Header
        $daily = CentreCommuneDaily::updateOrCreate([
            'centre_id' => $centre->id,
            'commune_id' => $commune->id,
            'date' => $date
        ], [
            'status' => 'draft', // Draft to show in Centre level
            'notes' => 'Restauration automatique du travail (Draft)',
        ]);

        // 2. Interventions
        DailyInterventions::updateOrCreate(
            ['daily_id' => $daily->id],
            [
                'nb_reclamations_recues' => 12,
                'nb_reclamations_traitees' => 10,
                'nb_points_noirs_recenses' => 3,
                'nb_points_noirs_traites' => 3,
                'nb_curage_reseau_ml' => 120,
                'nb_curage_avaloirs_unite' => 45,
                'nb_curage_regards_unite' => 15,
                'nb_reparations_fuites' => 2,
                'nb_remplacement_tampons' => 5,
            ]
        );

        // 3. Travaux
        DailyTravaux::updateOrCreate(
            ['daily_id' => $daily->id],
            [
                'pose_conduites_ml' => 50,
                'terrassement_m3' => 20,
                'remblais_m3' => 15,
                'refection_chausee_m2' => 30,
            ]
        );

        // 4. Frais
        DailyFrais::updateOrCreate(
            ['daily_id' => $daily->id],
            [
                'carburant_litres' => 50,
                'carburant_montant' => 1500,
                'reparation_vehicules' => 5000,
                'achats_pieces' => 2000,
                'autres_frais' => 0,
            ]
        );

        // 5. Consolidation (Simulating what Controller->submit() does)
        $uniteId = $centre->unite_id ?? 1;

        // Clean up previous consolidation for this source_id
        DB::table('u2_collecte_daily')->where('source_id', $daily->id)->where('source_table', 'centre_commune_daily')->delete();
        DB::table('u2_collecte_travaux')->where('source_id', $daily->id)->where('source_table', 'centre_commune_daily')->delete();

        // Insert into U2
        DB::table('u2_collecte_daily')->insert([
            'unite_id' => $uniteId,
            'centre_id' => $centre->id,
            'commune_id' => $commune->id,
            'source_level' => 'centre',
            'source_table' => 'centre_commune_daily',
            'source_id' => $daily->id,
            'date_reference' => $date,
            'nb_reclamations_recues' => 12,
            'nb_reclamations_traitees' => 10,
            'nb_points_noirs_recenses' => 3,
            'nb_points_noirs_traites' => 3,
            'nb_curage_reseau_ml' => 120,
            'nb_curage_avaloirs_unite' => 45,
            'nb_curage_regards_unite' => 15,
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        DB::table('u2_collecte_travaux')->insert([
            'unite_id' => $uniteId,
            'centre_id' => $centre->id,
            'commune_id' => $commune->id,
            'source_level' => 'centre',
            'source_table' => 'centre_commune_daily',
            'source_id' => $daily->id,
            'date_reference' => $date,
            'pose_conduites_ml' => 50,
            'curage_manuel_reseau_ml' => 0,
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        echo "Travail restauré avec succès.\n";
    }
}
