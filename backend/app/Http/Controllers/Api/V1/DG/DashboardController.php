<?php

namespace App\Http\Controllers\Api\V1\DG;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use App\Models\Unite;
use App\Models\Zone;
use App\Models\Unite\U2CollecteDaily;
use App\Models\Unite\U2CoutsFraisCentre;
use App\Models\Unite\U2CoutsFraisSr;
use App\Models\Unite\U2CoutsFraisStep;
use App\Models\Unite\U2SrExploitation;
use App\Models\Unite\U2PointNoir;
use App\Models\ZoneBilanStatus;

class DashboardController extends Controller
{
    /**
     * National Dashboard KPIs with Trend Analysis
     */
    public function index(Request $request)
    {
        $month = (int)$request->get('month', date('n'));
        $year = (int)$request->get('year', date('Y'));

        // Calculate current month stats
        $currentStats = $this->getStrategicStats($month, $year);

        // Calculate previous month stats for trends
        $prevMonth = $month === 1 ? 12 : $month - 1;
        $prevYear = $month === 1 ? $year - 1 : $year;
        $prevStats = $this->getStrategicStats($prevMonth, $prevYear);

        $kpis = [
            'collecte' => [
                'value' => $currentStats['collecte'],
                'trend' => $this->calculateTrend($currentStats['collecte'], $prevStats['collecte']),
                'unit' => 'm³'
            ],
            'costs' => [
                'value' => $currentStats['costs'],
                'trend' => $this->calculateTrend($currentStats['costs'], $prevStats['costs'], true), // inversed for costs
                'unit' => 'DA'
            ],
            'points_noirs' => [
                'value' => $currentStats['points_noirs'],
                'trend' => $this->calculateTrend($currentStats['points_noirs'], $prevStats['points_noirs'], true),
                'unit' => 'Points'
            ],
            'performance' => [
                'value' => $currentStats['performance'],
                'trend' => $this->calculateTrend($currentStats['performance'], $prevStats['performance']),
                'unit' => '%'
            ]
        ];

        return response()->json([
            'kpis' => $kpis,
            'summary' => [
                'total_zones' => Zone::count(),
                'submitted_zones' => ZoneBilanStatus::where('month', $month)->where('year', $year)
                    ->where('status', 'submitted_to_dg')->count(),
                'period' => "{$month}/{$year}"
            ]
        ]);
    }

    private function getStrategicStats($month, $year)
    {
        // Dynamic aggregation for Collecte
        $collecte = U2CollecteDaily::whereMonth('date_reference', $month)->whereYear('date_reference', $year)
            ->whereIn('status', ['validated', 'signed'])->sum('volume_collecte_m3');

        // Dynamic aggregation for Costs
        $costs = U2CoutsFraisCentre::whereMonth('date_reference', $month)->whereYear('date_reference', $year)
            ->whereIn('status', ['validated', 'signed'])->sum('total_general_da')
            + U2CoutsFraisSr::where('month', $month)->where('year', $year)->sum('total_general_da')
            + U2CoutsFraisStep::where('month', $month)->where('year', $year)->sum('total_da');

        $pointsNoirs = U2PointNoir::whereMonth('date_debut', $month)->whereYear('date_debut', $year)->count();

        // Performance metric (e.g., submission rate or specific technical KPI)
        $totalZones = Zone::count();
        $submitted = ZoneBilanStatus::where('month', $month)->where('year', $year)
            ->where('status', 'submitted_to_dg')->count();
        $performance = $totalZones > 0 ? ($submitted / $totalZones) * 100 : 0;

        return [
            'collecte' => (float)$collecte,
            'costs' => (float)$costs,
            'points_noirs' => $pointsNoirs,
            'performance' => round($performance, 2)
        ];
    }

    private function calculateTrend($current, $previous, $inversed = false)
    {
        if ($previous == 0) return 0;
        $trend = (($current - $previous) / $previous) * 100;
        return $inversed ? -$trend : $trend;
    }

    /**
     * Zone Performance Ranking
     */
    public function ranking(Request $request)
    {
        $month = $request->get('month', date('n'));
        $year = $request->get('year', date('Y'));

        $zones = Zone::all();
        $ranking = $zones->map(function ($zone) use ($month, $year) {
            $status = ZoneBilanStatus::where('zone_id', $zone->id)
                ->where('month', $month)->where('year', $year)->first();

            $uniteIds = $zone->unites->pluck('id');
            $validatedCount = U2CollecteDaily::whereIn('unite_id', $uniteIds)
                ->whereMonth('date_reference', $month)->whereYear('date_reference', $year)
                ->whereIn('status', ['validated', 'signed'])
                ->distinct('unite_id')->count();
            
            $totalUnits = $zone->unites->count();
            $completionRate = $totalUnits > 0 ? ($validatedCount / $totalUnits) * 100 : 0;

            return [
                'name' => $zone->name,
                'status' => $status ? $status->status : 'pending',
                'score' => round($completionRate, 2)
            ];
        })->sortByDesc('score')->values();

        return response()->json($ranking);
    }

    /**
     * Strategic Alerts and Anomalies
     */
    public function alerts(Request $request)
    {
        $month = $request->get('month', date('n'));
        $year = $request->get('year', date('Y'));

        $alerts = [];
        
        $recentPointsNoirs = U2PointNoir::whereMonth('date_debut', $month)->whereYear('date_debut', $year)->count();
        if ($recentPointsNoirs > 10) {
            $alerts[] = [
                'type' => 'danger',
                'message' => 'Augmentation anormale des Points Noirs (' . $recentPointsNoirs . ' enregistrés).',
                'target' => 'Direction Exploitation',
                'action_required' => 'Intervention d\'urgence requise'
            ];
        }

        $pendingZones = Zone::count() - ZoneBilanStatus::where('month', $month)->where('year', $year)
            ->where('status', 'submitted_to_dg')->count();
        if ($pendingZones > 0) {
            $alerts[] = [
                'type' => 'warning',
                'message' => "{$pendingZones} Zone(s) n'ont pas encore soumis leur bilan officiel.",
                'target' => 'Directions Regionales',
                'action_required' => 'Relance de collecte'
            ];
        }

        return response()->json($alerts);
    }
}
