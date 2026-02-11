<?php

namespace App\Http\Controllers\Api\V1\Centre;

use App\Http\Controllers\Controller;
use App\Http\Traits\ApiResponse;

use App\Models\Commune;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Carbon\Carbon;

class WeeklyConsolidatedController extends Controller
{
    use ApiResponse;

    /**
     * Get aggregated weekly data per commune for the authenticated centre.
     *
     * @param Request $request
     * @return \Illuminate\Http\JsonResponse
     */
    public function index(Request $request)
    {
        $request->validate([
            'week_start' => 'required|date'
        ]);

        $centreId = Auth::user()->centre_id;
        $weekStart = Carbon::parse($request->query('week_start'))->startOfDay();
        $weekEnd = $weekStart->copy()->addDays(6)->endOfDay();

        // 1. Get all communes for this centre with their statics
        $communes = Commune::with('statics')->where('centre_id', $centreId)->get();

        // 2. Aggregate data per commune for this week using a single query join
        $weeklyAggregates = DB::table('centre_commune_daily')
            ->where('centre_id', $centreId)
            ->whereBetween('date', [$weekStart->format('Y-m-d'), $weekEnd->format('Y-m-d')])
            ->join('daily_interventions', 'centre_commune_daily.id', '=', 'daily_interventions.daily_id')
            ->leftJoin('daily_travaux', 'centre_commune_daily.id', '=', 'daily_travaux.daily_id')
            ->leftJoin('daily_frais', 'centre_commune_daily.id', '=', 'daily_frais.daily_id')
            ->select(
                'commune_id',
                DB::raw('SUM(nb_reclamations_total) as nb_reclamations_total'),
                DB::raw('SUM(nb_reclamations_traitees) as nb_reclamations_traitees'),
                DB::raw('SUM(nb_reclamations_non_traitees) as nb_reclamations_non_traitees'),
                DB::raw('SUM(nb_obstructions) as nb_obstructions'),
                DB::raw('SUM(nb_debordements) as nb_debordements'),
                DB::raw('SUM(nb_obstructions_traitees) as nb_obstructions_traitees'),
                DB::raw('SUM(nb_debordements_traitees) as nb_debordements_traitees'),
                DB::raw('SUM(nb_interventions_preventives) as nb_interventions_preventives'),
                DB::raw('SUM(nb_interventions_curatives) as nb_interventions_curatives'),
                DB::raw('SUM(lineaire_reseau_cure_ml) as lineaire_reseau_cure_ml'),
                DB::raw('SUM(nb_regards_cures) as nb_regards_cures'),
                DB::raw('SUM(nb_avaloirs_cures) as nb_avaloirs_cures'),
                DB::raw('SUM(caniveaux_cures_ml) as caniveaux_cures_ml'),
                DB::raw('SUM(volume_collecte_m3) as volume_collecte_m3'),
                DB::raw('SUM(dechets_evacues_m3) as dechets_evacues_m3'),
                
                // Travaux
                DB::raw('SUM(pose_conduites_ml) as pose_conduites_ml'),
                DB::raw('SUM(regards_realises) as regards_realises'),
                DB::raw('SUM(branchements_realises) as branchements_realises'),
                DB::raw('SUM(montant) as montant'),

                // Frais (excluding personal costs as they are removed)
                DB::raw('SUM(achats_materiels_materiaux) as achats_materiels_materiaux'),
                DB::raw('SUM(achats_pdr) as achats_pdr'),
                DB::raw('SUM(achats_outillages) as achats_outillages'),
                DB::raw('SUM(prestations_exterieures) as prestations_exterieures'),
                DB::raw('SUM(carburants_lubrifiants) as carburants_lubrifiants'),
                DB::raw('SUM(epi) as epi'),
                DB::raw('SUM(location_sous_traitance) as location_sous_traitance'),
                DB::raw('SUM(quincaillerie) as quincaillerie')
            )
            ->groupBy('commune_id')
            ->get()
            ->keyBy('commune_id');

        // 3. Get the CentreWeekly record (Forms data)
        $centreWeekly = \App\Models\CentreWeekly::with(['preventive', 'curative'])
            ->where('centre_id', $centreId)
            ->where('week_start', $weekStart->format('Y-m-d'))
            ->first();

        // 4. Merge data
        $communeBreakdown = $communes->map(function ($commune) use ($weeklyAggregates) {
            $agg = $weeklyAggregates->get($commune->id);
            return [
                'commune_id' => $commune->id,
                'commune_name' => $commune->name,
                'statics' => $commune->statics,
                'weekly_data' => $agg ? (array)$agg : null
            ];
        });

        return $this->success([
            'centre_name' => Auth::user()->centre->name,
            'wilaya_code' => Auth::user()->centre->wilaya_code,
            'wilaya_name' => Auth::user()->centre->wilaya_name,
            'nb_communes' => $communes->count(),
            'centre_weekly' => $centreWeekly,
            'communes' => $communeBreakdown
        ]);
    }
}
