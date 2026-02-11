<?php

namespace App\Services;

use App\Models\CentreCommuneDaily;
use App\Models\CentreCommuneWeekly;
use App\Models\WeeklyPreventive;
use Illuminate\Support\Facades\DB;
use Carbon\Carbon;

class WeeklyAggregationService
{
    /**
     * Aggregate daily data into weekly data for a given date range.
     * The range identifies which week to process.
     *
     * @param int $centreId
     * @param string $referenceDate Any date within the target week
     */
    public function aggregate(int $centreId, string $referenceDate)
    {
        // 1. Determine Week Boundaries (Saturday -> Friday)
        $date = \Carbon\Carbon::parse($referenceDate);
        
        // If it's Saturday, start is today. If not, go back to last Saturday.
        $weekStart = $date->copy()->startOfWeek(\Carbon\Carbon::SATURDAY);
        $weekEnd = $weekStart->copy()->addDays(6);

        return \Illuminate\Support\Facades\DB::transaction(function () use ($centreId, $weekStart, $weekEnd) {
            
            // 2. Fetch all daily records for this week within the entire center
            $dailies = \App\Models\CentreCommuneDaily::with('interventions')
                ->where('centre_id', $centreId)
                ->whereBetween('date', [$weekStart->format('Y-m-d'), $weekEnd->format('Y-m-d')])
                ->get();

            // 3. Calculate Sums
            $preventiveAgg = [
                'lineaire_cure_ml' => 0,
                'nb_regards_cures' => 0,
                'nb_avaloirs_cures' => 0,
                'caniveaux_cures_ml' => 0,
                'dechets_evacues_m3' => 0,
            ];

            $curativeAgg = [
                'nb_reclamations_total' => 0,
                'nb_reclamations_traitees' => 0,
                'nb_obstructions' => 0,
                'nb_obstructions_traitees' => 0,
                'nb_debordements' => 0,
                'nb_debordements_traitees' => 0,
                'nb_interventions_curatives' => 0,
            ];

            foreach ($dailies as $daily) {
                if ($daily->interventions) {
                    // Preventive Aggregates
                    $preventiveAgg['lineaire_cure_ml'] += $daily->interventions->lineaire_reseau_cure_ml;
                    $preventiveAgg['nb_regards_cures'] += $daily->interventions->nb_regards_cures;
                    $preventiveAgg['nb_avaloirs_cures'] += $daily->interventions->nb_avaloirs_cures;
                    $preventiveAgg['caniveaux_cures_ml'] += $daily->interventions->caniveaux_cures_ml;
                    $preventiveAgg['dechets_evacues_m3'] += $daily->interventions->dechets_evacues_m3;

                    // Curative Aggregates
                    $curativeAgg['nb_reclamations_total'] += $daily->interventions->nb_reclamations_total;
                    $curativeAgg['nb_reclamations_traitees'] += $daily->interventions->nb_reclamations_traitees;
                    $curativeAgg['nb_obstructions'] += $daily->interventions->nb_obstructions;
                    $curativeAgg['nb_obstructions_traitees'] += $daily->interventions->nb_obstructions_traitees;
                    $curativeAgg['nb_debordements'] += $daily->interventions->nb_debordements;
                    $curativeAgg['nb_debordements_traitees'] += $daily->interventions->nb_debordements_traitees;
                    $curativeAgg['nb_interventions_curatives'] += $daily->interventions->nb_interventions_curatives;
                }
            }

            // Fetch Centre details for identification
            $centre = \App\Models\Centre::find($centreId);
            $identification = [
                'wilaya_code' => $centre ? $centre->wilaya_code : null,
                'wilaya_name' => $centre ? $centre->wilaya_name : null,
                'nb_communes' => $centre ? $centre->communes()->count() : 0,
            ];

            // 4. Create or Update Weekly Header (Centre-Level)
            $weekly = \App\Models\CentreWeekly::firstOrCreate(
                [
                    'centre_id' => $centreId,
                    'week_start' => $weekStart->format('Y-m-d')
                ],
                [
                    'week_end' => $weekEnd->format('Y-m-d')
                ]
            );

            // 5. Update Weekly Preventative & Curative (Aggregated Fields Only)
            \App\Models\WeeklyPreventive::updateOrCreate(
                ['weekly_id' => $weekly->id],
                array_merge($preventiveAgg, $identification)
            );

            \App\Models\WeeklyCurative::updateOrCreate(
                ['weekly_id' => $weekly->id],
                array_merge($curativeAgg, $identification)
            );

            return $weekly->load(['preventive', 'curative']);
        });
    }
}
