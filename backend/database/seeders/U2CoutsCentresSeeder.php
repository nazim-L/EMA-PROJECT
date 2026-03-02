<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use App\Models\Centre;
use App\Models\Unite;
use Carbon\Carbon;

class U2CoutsCentresSeeder extends Seeder
{
    public function run(): void
    {
        $unite = Unite::first();
        if (!$unite) return;

        $year = 2024;
        $month = 2;

        foreach ($unite->centres as $centre) {
            // Aggregate daily_frais for this centre and period
            $totals = DB::table('daily_frais')
                ->join('centre_commune_daily', 'daily_frais.daily_id', '=', 'centre_commune_daily.id')
                ->where('centre_commune_daily.centre_id', $centre->id)
                ->whereYear('centre_commune_daily.date', $year)
                ->whereMonth('centre_commune_daily.date', $month)
                ->select([
                    DB::raw('SUM(frais_personnel_cadre) as cadre'),
                    DB::raw('SUM(frais_personnel_maitrise) as maitrise'),
                    DB::raw('SUM(frais_personnel_execution) as execution'),
                    DB::raw('SUM(achats_materiels_materiaux) as mat'),
                    DB::raw('SUM(achats_pdr) as pdr'),
                    DB::raw('SUM(achats_outillages) as out_'),
                    DB::raw('SUM(prestations_exterieures) as prest'),
                    DB::raw('SUM(carburants_lubrifiants) as carb'),
                    DB::raw('SUM(epi) as epi'),
                    DB::raw('SUM(location_sous_traitance) as loc'),
                    DB::raw('SUM(quincaillerie) as quin'),
                ])->first();

            // If no data, generate dummy for demo
            if (!$totals->cadre && !$totals->mat) {
                $totals = (object)[
                    'cadre' => rand(50000, 150000), 'maitrise' => rand(40000, 100000), 'execution' => rand(30000, 80000),
                    'mat' => rand(10000, 50000), 'pdr' => rand(5000, 20000), 'out_' => rand(2000, 10000), 'prest' => rand(5000, 30000),
                    'carb' => rand(15000, 40000), 'epi' => rand(2000, 8000), 'loc' => rand(10000, 50000), 'quin' => rand(1000, 5000)
                ];
            }

            $totalGeneral = array_sum((array)$totals);

            DB::table('u2_couts_frais_centres')->updateOrInsert(
                ['unite_id' => $unite->id, 'centre_id' => $centre->id, 'month' => $month, 'year' => $year],
                [
                    'source_id' => 0,
                    'frais_personnel_cadre' => $totals->cadre,
                    'frais_personnel_maitrise' => $totals->maitrise,
                    'frais_personnel_execution' => $totals->execution,
                    'achats_materiels_materiaux' => $totals->mat,
                    'achats_pdr' => $totals->pdr,
                    'achats_outillages' => $totals->out_,
                    'prestations_exterieures' => $totals->prest,
                    'carburants_lubrifiants' => $totals->carb,
                    'epi' => $totals->epi,
                    'location_sous_traitance' => $totals->loc,
                    'quincaillerie' => $totals->quin,
                    'total_general_da' => $totalGeneral,
                    'status' => 'validated',
                    'created_at' => now(),
                    'updated_at' => now(),
                ]
            );
        }
    }
}
