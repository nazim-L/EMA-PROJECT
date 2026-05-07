<?php

namespace App\Http\Controllers\Api\V1\DG;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\DgBilanStatus;
use App\Models\Zone;
use App\Models\Centre;
use App\Models\Commune;
use App\Models\ZoneBilanStatus;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Schema;

class BilanController extends Controller
{
    /**
     * Get Current National Bilan Status
     */
    public function status(Request $request)
    {
        $month = $request->get('month', date('n'));
        $year = $request->get('year', date('Y'));

        $status = DgBilanStatus::where('month', $month)
            ->where('year', $year)
            ->first();

        // Count how many zones have submitted
        $totalZones = Zone::count();
        $submittedZones = ZoneBilanStatus::where('month', $month)
            ->where('year', $year)
            ->where('status', 'submitted_to_dg')
            ->count();

        return response()->json([
            'status' => $status ? $status->status : 'pending',
            'details' => $status,
            'submission_progress' => [
                'total' => $totalZones,
                'submitted' => $submittedZones,
                'is_ready' => $totalZones > 0 && $submittedZones === $totalZones
            ]
        ]);
    }

    /**
     * Final National Validation (L4 DG)
     */
    public function validateNational(Request $request)
    {
        $month = $request->validate(['month' => 'required|integer'])['month'];
        $year = $request->validate(['year' => 'required|integer'])['year'];

        // 1. Verify all Zones have submitted
        $totalZones = Zone::count();
        $submittedZones = ZoneBilanStatus::where('month', $month)
            ->where('year', $year)
            ->where('status', 'submitted_to_dg')
            ->count();

        if ($submittedZones < $totalZones) {
            return response()->json([
                'message' => 'Toutes les Zones doivent soumettre leur bilan avant la validation nationale.',
                'error' => 'MISSING_SUBMISSIONS',
                'missing' => $totalZones - $submittedZones
            ], 400);
        }

        // 2. Perform Validation
        $status = DgBilanStatus::updateOrCreate(
            ['month' => $month, 'year' => $year],
            [
                'status' => 'validated',
                'validated_by' => Auth::id(),
                'validated_at' => now()
            ]
        );

        return response()->json([
            'message' => 'Bilan national validé avec succès.',
            'status' => $status
        ]);
    }

    /**
     * Get detailed data for a specific operational module (DG Level)
     */
    public function getModuleData(Request $request)
    {
        $module = $request->get('module');
        $month = $request->get('month', date('n'));
        $year = $request->get('year', date('Y'));
        $zoneId = $request->get('zone_id');
        $uniteId = $request->get('unite_id');
        $consolidated = $request->boolean('consolidated', false);

        $mapping = [
            'collecte_daily' => \App\Models\Unite\U2CollecteDaily::class,
            'collecte_statique' => \App\Models\Unite\U2CollecteStatique::class,
            'collecte_travaux' => \App\Models\Unite\U2CollecteTravaux::class,
            'costs_centre' => \App\Models\Unite\U2CoutsFraisCentre::class,
            'costs_sr' => \App\Models\Unite\U2CoutsFraisSr::class,
            'costs_step' => \App\Models\Unite\U2CoutsFraisStep::class,
            'costs_effectifs' => \App\Models\Unite\U2CoutsEffectifs::class,
            'energie_sr' => \App\Models\Unite\U2EnergieSr::class,
            'energie_step' => \App\Models\Unite\U2EnergieStep::class,
            'sr_exploitation' => \App\Models\Unite\U2SrExploitation::class,
            'sr_arrets' => \App\Models\Unite\U2SrArret::class,
            'sr_highlights' => \App\Models\Unite\U2SrHighlight::class,
            'sr_diagnostics' => \App\Models\Unite\U2SrDiagnostic::class,
            'maintenance' => \App\Models\Unite\U2MaintenanceBilan::class,
            'materiel' => \App\Models\Unite\U2MoyenMateriel::class,
            'ratios' => \App\Models\Unite\U2RatioExploitation::class,
            'points_noirs' => \App\Models\Unite\U2PointNoir::class,
            'weekly_curative' => \App\Models\Unite\U2WeeklyCurative::class,
            'weekly_preventive' => \App\Models\Unite\U2WeeklyPreventive::class,
            'sr_fiches' => \App\Models\Unite\U2SrStatique::class,
            'sr_statique' => \App\Models\Unite\U2SrStatique::class,
        ];

        if (!$module || !isset($mapping[$module])) {
            return response()->json(['error' => 'Module invalide.'], 400);
        }

        $modelClass = $mapping[$module];
        $tableName = (new $modelClass)->getTable();
        $columns = \Illuminate\Support\Facades\Schema::getColumnListing($tableName);

        $query = $modelClass::query();
        
        \Log::info("DG Bilan Query: Module={$module}, Month={$month}, Year={$year}");

        // Handle Period Filtering (More Robust)
        if (in_array('month', $columns) && in_array('year', $columns)) {
            $query->where('month', (int)$month)->where('year', (int)$year);
        } elseif (in_array('date_reference', $columns)) {
            $query->where(function($q) use ($month, $year) {
                $q->whereMonth('date_reference', $month)->whereYear('date_reference', $year)
                  ->orWhere('date_reference', 'like', "$year-" . str_pad($month, 2, '0', STR_PAD_LEFT) . "-%");
            });
        } elseif (in_array('date', $columns)) {
            $query->whereMonth('date', $month)->whereYear('date', $year);
        } elseif (in_array('week_number', $columns) && in_array('year', $columns)) {
            // Return records for the selected year (can't easily filter weeks by month at DB level without dates)
            $query->where('year', (int)$year);
        }

        if ($uniteId) {
            $query->where('unite_id', $uniteId);
        } elseif ($zoneId) {
            $query->whereHas('unite', function($q) use ($zoneId) {
                $q->where('zone_id', $zoneId);
            });
        }

        // Centre / Commune filtering for collecte modules
        $centreId = $request->get('centre_id');
        $communeId = $request->get('commune_id');
        $collecteModules = ['collecte_daily', 'collecte_statique', 'collecte_travaux'];

        if (in_array($module, $collecteModules)) {
            if ($centreId && $centreId !== 'all') {
                if (in_array('centre_id', $columns)) {
                    $query->where('centre_id', (int) $centreId);
                }
            }
            if ($communeId && $communeId !== 'all') {
                if (in_array('commune_id', $columns)) {
                    $query->where('commune_id', (int) $communeId);
                }
            }
        }

        if ($consolidated) {
            // Identify numeric columns to sum
            $selects = ['unite_id'];
            foreach ($columns as $col) {
                if (str_contains($col, 'vol') || str_contains($col, 'nb_') || str_contains($col, 'montant') 
                   || str_contains($col, 'frais') || str_contains($col, 'total') || str_contains($col, 'cost')
                   || str_contains($col, 'debit') || str_contains($col, 'consommation') || str_contains($col, 'quantite')
                   || str_contains($col, 'lineaire') || str_contains($col, 'cure')) {
                    $selects[] = \Illuminate\Support\Facades\DB::raw("SUM($col) as $col");
                }
            }
            $query->select($selects)->groupBy('unite_id');
        }

        $data = $query->with(['unite.zone'])->get();

        // Fetch submission status for all zones involved in this data set
        $zoneIds = $data->pluck('unite.zone_id')->unique()->filter();
        $statuses = \App\Models\ZoneBilanStatus::whereIn('zone_id', $zoneIds)
            ->where('month', $month)
            ->where('year', $year)
            ->get()
            ->keyBy('zone_id');

        // Attach status to records
        $data->each(function($item) use ($statuses) {
            $zId = $item->unite->zone_id ?? null;
            $item->zone_submission = $statuses->get($zId);
        });

        return response()->json([
            'module' => $module,
            'consolidated' => $consolidated,
            'records' => $data,
            'count' => $data->count(),
            'period_status' => $statuses // Also return all relevant zone statuses for the header/filters
        ]);
    }

    /**
     * Get filtering metadata (all centres + communes) for DG-level filtering.
     * Returns all centres across all unités with their communes.
     */
    public function getFiltersMetadata(Request $request)
    {
        $centres = Centre::with('communes')->orderBy('name')->get();

        $centresData = $centres->map(function ($centre) {
            return [
                'id' => $centre->id,
                'name' => $centre->name,
                'unite_id' => $centre->unite_id,
                'communes' => $centre->communes->map(fn($c) => [
                    'id' => $c->id,
                    'name' => $c->name,
                ])->values(),
            ];
        })->values();

        $communesData = $centres
            ->flatMap(function ($centre) {
                return $centre->communes->map(fn($commune) => [
                    'id' => $commune->id,
                    'name' => $commune->name,
                    'centre_id' => $centre->id,
                ]);
            })
            ->groupBy('id')
            ->map(function ($group) {
                $first = $group->first();
                return [
                    'id' => $first['id'],
                    'name' => $first['name'],
                    'centre_ids' => $group->pluck('centre_id')->unique()->values(),
                ];
            })
            ->values();

        return response()->json([
            'centres' => $centresData,
            'communes' => $communesData,
        ]);
    }
}
