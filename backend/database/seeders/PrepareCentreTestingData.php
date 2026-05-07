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

class PrepareCentreTestingData extends Seeder
{
    public function run()
    {
        $date = Carbon::today()->format('Y-m-d');
        $centre = Centre::where('code', 'C_ALGER_C')->first(); 
        
        if (!$centre) {
            $centre = Centre::first();
        }

        $communesData = [
            ['name' => 'El Biar', 'code' => 'COM_EL_BIAR'],
            ['name' => 'Ben Aknoun', 'code' => 'COM_BEN_AKNOUN'],
            ['name' => 'Gue de Constantine', 'code' => 'COM_GUE_CONSTANTINE']
        ];

        // Clean existing today's data for this centre to avoid duplicates
        $existingDailyIds = CentreCommuneDaily::where('centre_id', $centre->id)
            ->where('date', $date)
            ->pluck('id');
            
        DailyInterventions::whereIn('daily_id', $existingDailyIds)->delete();
        DailyTravaux::whereIn('daily_id', $existingDailyIds)->delete();
        DailyFrais::whereIn('daily_id', $existingDailyIds)->delete();
        CentreCommuneDaily::whereIn('id', $existingDailyIds)->delete();

        foreach ($communesData as $data) {
            $commune = Commune::where('name', $data['name'])->first();
            if (!$commune) {
                $commune = Commune::create([
                    'name' => $data['name'], 
                    'code' => $data['code'], 
                    'centre_id' => $centre->id,
                    'wilaya_code' => '16'
                ]);
            }

            // Create Draft Data (status='draft') so user can see and click "Submit"
            $daily = CentreCommuneDaily::create([
                'centre_id' => $centre->id,
                'commune_id' => $commune->id,
                'date' => $date,
                'status' => 'draft',
                'created_by' => 1
            ]);

            // Add Interventions detail
            DailyInterventions::create([
                'daily_id' => $daily->id,
                'nb_reclamations_recues' => rand(5, 15),
                'nb_reclamations_traitees' => rand(3, 5),
                'nb_points_noirs_recenses' => rand(1, 4),
                'nb_points_noirs_traites' => rand(1, 2),
                'nb_curage_reseau_ml' => rand(100, 300),
                'nb_curage_avaloirs_unite' => rand(20, 50),
                'nb_curage_regards_unite' => rand(10, 20),
            ]);

            // Add Travaux detail
            DailyTravaux::create([
                'daily_id' => $daily->id,
                'pose_conduites_ml' => rand(20, 100),
                'terrassement_m3' => rand(10, 50),
                'remblais_m3' => rand(5, 30),
            ]);

            // Add Frais detail
            DailyFrais::create([
                'daily_id' => $daily->id,
                'carburant_litres' => rand(20, 60),
                'carburant_montant' => rand(1000, 3000),
                'reparation_vehicules' => 0,
            ]);
        }

        echo "Données de test prêtes pour le Centre dans les 3 communes (Statut: Brouillon).\n";
    }
}
