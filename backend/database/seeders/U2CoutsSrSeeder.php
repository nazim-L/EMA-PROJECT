<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use App\Models\Centre;
use App\Models\Unite;
use Carbon\Carbon;

class U2CoutsSrSeeder extends Seeder
{
    public function run(): void
    {
        $unite = Unite::first();
        if (!$unite) return;

        $year = 2024;
        $month = 2; // Février 2024 demo data

        foreach ($unite->centres as $centre) {
            // Get SRs for this centre
            $srs = DB::table('srs')->where('centre_sr_id', $centre->id)->get();
            
            foreach ($srs as $sr) {
                // Generate dummy data resembling L1 aggregated data
                $cadre = rand(20000, 80000);
                $maitrise = rand(15000, 60000);
                $execution = rand(10000, 50000);
                
                $energie = rand(30000, 150000);
                
                $pdr = rand(5000, 30000);
                $petitEq = rand(2000, 15000);
                $matOut = rand(3000, 20000);
                $prestExt = rand(10000, 50000);
                
                $carb = rand(5000, 25000);
                $epi = rand(1000, 8000);
                $quin = rand(500, 5000);
                
                $totalGeneral = $cadre + $maitrise + $execution + $energie + $pdr + $petitEq + $matOut + $prestExt + $carb + $epi + $quin;

                DB::table('u2_couts_frais_sr')->updateOrInsert(
                    ['unite_id' => $unite->id, 'sr_name' => $sr->name, 'month' => $month, 'year' => $year],
                    [
                        'centre_id' => $centre->id,
                        'source_id' => $sr->id,
                        'frais_personnel_cadre' => $cadre,
                        'frais_personnel_maitrise' => $maitrise,
                        'frais_personnel_execution' => $execution,
                        'frais_energie' => $energie,
                        'achats_pdr' => $pdr,
                        'achats_petit_equipement' => $petitEq,
                        'achats_materiels_outillages' => $matOut,
                        'prestations_exterieures' => $prestExt,
                        'carburants_lubrifiants' => $carb,
                        'epi' => $epi,
                        'quincaillerie' => $quin,
                        'total_general_da' => $totalGeneral,
                        'status' => 'validated',
                        'created_at' => now(),
                        'updated_at' => now(),
                    ]
                );
            }
        }
    }
}
