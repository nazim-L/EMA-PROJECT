<?php

namespace App\Http\Controllers\Api\V1\Unite;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use App\Models\U2BaseModel;
use App\Models\Commune;

class U2ConsolidationController extends Controller
{
    /**
     * Update an existing consolidated record for a dynamic model
     * @param Request $request Updated record data
     * @param string $modelClass The class name of the target model
     * @param int $id The record ID
     * @return \Illuminate\Http\JsonResponse
     */
    public function update(Request $request, $modelClass, $id)
    {
        $class = "App\\Models\\Unite\\" . $modelClass;
        if (!class_exists($class)) {
            return response()->json(['message' => 'Modèle non trouvé'], 404);
        }

        $record = $class::findOrFail($id);

        // Security: Check if record is signed (locked)
        if ($record->status === 'signed') {
            return response()->json(['message' => 'Ce rapport est signé et ne peut plus être modifié'], 403);
        }

        $record->update($request->all());

        return response()->json([
            'message' => 'Enregistrement mis à jour avec succès',
            'data' => $record
        ]);
    }

    /**
     * Update the workflow status of a consolidated record
     * Transitions: submitted -> validated or rejected, validated -> signed
     * @param Request $request New status and optional rejection reason
     * @param string $modelClass The class name of the target model
     * @param int $id The record ID
     * @return \Illuminate\Http\JsonResponse
     */
    public function updateStatus(Request $request, $modelClass, $id)
    {
        $fullModelClass = "App\\Models\\Unite\\" . $modelClass;
        if (!class_exists($fullModelClass)) {
            return response()->json(['error' => 'Model not found'], 404);
        }

        $record = $fullModelClass::findOrFail($id);
        
        // Authorization check (Unit role required + ownership)
        $this->authorize('update', $record);

        $validated = $request->validate([
            'status' => ['required', Rule::in(['validated', 'rejected', 'signed'])],
            'rejection_reason' => 'required_if:status,rejected|string|nullable'
        ]);

        // Business Rules for transitions
        if ($record->status === 'signed') {
            return response()->json(['error' => 'Signed records cannot be modified'], 403);
        }

        if ($validated['status'] === 'signed' && $record->status !== 'validated') {
            return response()->json(['error' => 'Only validated records can be signed'], 403);
        }

        $updateData = [
            'status' => $validated['status'],
            'validated_by' => auth()->id(),
            'validated_at' => now()
        ];

        if ($validated['status'] === 'rejected') {
            $updateData['rejection_reason'] = $validated['rejection_reason'];
        }

        if ($validated['status'] === 'signed') {
            $updateData['signature_token'] = bin2hex(random_bytes(16)); // Simple hash
        }

        $record->update($updateData);

        return response()->json([
            'message' => "Record status updated to {$validated['status']}",
            'data' => $record
        ]);
    }

    /**
     * List and filter consolidated records for the unit's context
     * @param Request $request Filters (status, date, month, year, search, etc.)
     * @param string $modelClass The class name of the target model
     * @return \Illuminate\Http\JsonResponse Paginated results with joined metadata
     */
    public function index(Request $request, $modelClass)
    {
        $fullModelClass = "App\\Models\\Unite\\" . $modelClass;
        if (!class_exists($fullModelClass)) {
            return response()->json(['error' => 'Model not found'], 404);
        }

        $uniteId = auth()->user()->unite_id;
        $tableName = (new $fullModelClass)->getTable();
        $query = $fullModelClass::query();
        
        if ($uniteId) {
            $query->where($tableName . '.unite_id', $uniteId);
        }

        // Unified joins for location metadata using new direct columns
        $locationModels = [
            'U2CollecteDaily', 'U2CollecteStatique', 'U2CollecteTravaux', 
            'U2WeeklyPreventive', 'U2WeeklyCurative', 'U2PointNoir'
        ];

        if (in_array($modelClass, $locationModels) || strpos($modelClass, 'PointNoir') !== false || strpos($modelClass, 'Weekly') !== false) {
            $query->select($tableName . '.*')
                  ->leftJoin('centres', $tableName . '.centre_id', '=', 'centres.id')
                  ->leftJoin('communes', $tableName . '.commune_id', '=', 'communes.id')
                  ->addSelect('centres.name as centre_name', 'communes.name as commune_name');

            if ($request->has('centre_id') && $request->centre_id !== 'all') {
                $query->where($tableName . '.centre_id', $request->centre_id);
            }
        }

        if ($modelClass === 'U2CoutsFraisCentre' || $modelClass === 'U2CoutsCentres' || $modelClass === 'U2CoutsFraisSr') {
            $query->select($tableName . '.*')
                  ->join('centres', $tableName . '.centre_id', '=', 'centres.id')
                  ->addSelect('centres.name as centre_name');
            
            if ($request->has('centre_id') && $request->centre_id !== 'all') {
                $query->where($tableName . '.centre_id', $request->centre_id);
            }
        }

        if (strpos($modelClass, 'Sr') !== false) {
            $query->select($tableName . '.*');
            
            if ($modelClass === 'U2SrExploitation' || $modelClass === 'U2SrArret') {
                // Use LEFT JOIN so manual entries (no u2_sr_statique_id) still appear
                $query->leftJoin('u2_sr_statique', $tableName . '.u2_sr_statique_id', '=', 'u2_sr_statique.id')
                      ->addSelect(
                          \Illuminate\Support\Facades\DB::raw("COALESCE(NULLIF({$tableName}.nom_sr, ''), u2_sr_statique.nom_sr) as nom_sr"),
                          \Illuminate\Support\Facades\DB::raw("u2_sr_statique.localisation as localisation")
                      );

                $query->leftJoin('srs', 'u2_sr_statique.source_id', '=', 'srs.id')
                      ->leftJoin('centre_sr', 'srs.centre_sr_id', '=', 'centre_sr.id')
                      ->addSelect('centre_sr.name as centre_name');
            } elseif ($modelClass === 'U2SrStatique') {
                // source_id = srs.id
                $query->leftJoin('srs', function($join) use ($tableName) {
                    $join->on($tableName . '.source_id', '=', 'srs.id')
                         ->where($tableName . '.source_level', '=', 'centre_sr');
                })
                ->leftJoin('centre_sr', 'srs.centre_sr_id', '=', 'centre_sr.id')
                ->addSelect('centre_sr.name as centre_name');
            } elseif ($modelClass === 'U2SrHighlight') {
                // source_id = sr_highlights.id → sr_highlights.centre_sr_id → centre_sr
                $query->leftJoin('sr_highlights', function($join) use ($tableName) {
                    $join->on($tableName . '.source_id', '=', 'sr_highlights.id')
                         ->where($tableName . '.source_level', '=', 'centre_sr');
                })
                ->leftJoin('centre_sr', 'sr_highlights.centre_sr_id', '=', 'centre_sr.id')
                ->addSelect('centre_sr.name as centre_name');
            }

            if ($request->has('centre_id') && $request->centre_id !== 'all') {
                $query->where('centre_sr.id', $request->centre_id);
            }
        }

        // Standardized Filtering
        if ($request->has('status') && $request->status !== 'all') {
            $query->where($tableName . '.status', $request->status);
        }

        // Nature filter (for Points Noirs)
        if ($request->has('nature') && $request->nature !== 'all' && $request->nature !== '') {
            if (\Illuminate\Support\Facades\Schema::hasColumn($tableName, 'nature')) {
                $query->where($tableName . '.nature', $request->nature);
            }
        }

        // Commune filter: match commune_id, or centre-level rows (commune_id null) whose centre
        // owns this commune (e.g. U2Weekly* consolidated from centre_weekly without per-commune id).
        // Also match legacy string column `commune` (e.g. u2_points_noirs) when commune_id was not stored.
        if ($request->has('commune') && $request->commune !== 'all' && $request->commune !== '') {
            $communeId = (int) $request->commune;
            if ($communeId > 0 && \Illuminate\Support\Facades\Schema::hasColumn($tableName, 'commune_id')) {
                $communeRow = Commune::find($communeId);
                $communeName = $communeRow?->name;
                $centreIdForCommune = $communeRow?->centre_id;

                $query->where(function ($q) use ($tableName, $communeId, $communeName, $centreIdForCommune) {
                    $q->where($tableName . '.commune_id', $communeId);

                    if ($centreIdForCommune && \Illuminate\Support\Facades\Schema::hasColumn($tableName, 'centre_id')) {
                        $q->orWhere(function ($q2) use ($tableName, $centreIdForCommune) {
                            $q2->whereNull($tableName . '.commune_id')
                                ->where($tableName . '.centre_id', $centreIdForCommune);
                        });
                    }

                    if ($communeName && \Illuminate\Support\Facades\Schema::hasColumn($tableName, 'commune')) {
                        $q->orWhere($tableName . '.commune', $communeName);
                    }
                });
            }
        }

        if ($request->has('search') && $request->search !== '') {
            $searchTerm = '%' . $request->search . '%';
            $query->where(function($q) use ($searchTerm, $tableName, $modelClass) {
                if ($modelClass === 'U2EnergieStep') {
                    $q->where($tableName . '.station_epuration_name', 'like', $searchTerm);
                } elseif ($modelClass === 'U2EnergieSr') {
                    $q->where($tableName . '.station_relevage_name', 'like', $searchTerm);
                } else {
                    $columns = ['nature', 'agglomeration', 'adresse', 'commune', 'designation_operation', 'step_sr_name', 'nom_sr'];
                    foreach ($columns as $idx => $col) {
                        if (\Illuminate\Support\Facades\Schema::hasColumn($tableName, $col)) {
                            if ($idx === 0) {
                                $q->where($tableName . '.' . $col, 'like', $searchTerm);
                            } else {
                                $q->orWhere($tableName . '.' . $col, 'like', $searchTerm);
                            }
                        }
                    }
                }
            });
        }

        // Time filtering (Skipped for static models as they are persistent and shouldn't be filtered by date)
        $isStaticModel = in_array($modelClass, ['U2CollecteStatique', 'U2SrStatique']);

        $weeklyLocationOnly = $request->boolean('weekly_location_only')
            && in_array($modelClass, ['U2WeeklyPreventive', 'U2WeeklyCurative'], true);

        $statiqueLocationOnly = $request->boolean('statique_location_only')
            && $modelClass === 'U2CollecteStatique';

        $pointNoirLocationOnly = $request->boolean('point_noir_location_only')
            && $modelClass === 'U2PointNoir';

        if (!$isStaticModel && !$weeklyLocationOnly && !$pointNoirLocationOnly) {
            if ($request->has('date') && $request->date !== '') {
                if (\Illuminate\Support\Facades\Schema::hasColumn($tableName, 'date')) {
                    $query->whereDate($tableName . '.date', $request->date);
                } elseif (\Illuminate\Support\Facades\Schema::hasColumn($tableName, 'date_reference')) {
                    $query->whereDate($tableName . '.date_reference', $request->date);
                } elseif (\Illuminate\Support\Facades\Schema::hasColumn($tableName, 'week_start')) {
                    $query->whereDate($tableName . '.week_start', $request->date);
                } elseif (\Illuminate\Support\Facades\Schema::hasColumn($tableName, 'date_arret')) {
                    $query->whereDate($tableName . '.date_arret', $request->date);
                } elseif (\Illuminate\Support\Facades\Schema::hasColumn($tableName, 'date_debut')) {
                    $query->whereDate($tableName . '.date_debut', $request->date);
                }
            } 
            
            if ($request->has('year') && $request->year !== '' && $request->year !== 'all') {
                $year = $request->year;
                if (\Illuminate\Support\Facades\Schema::hasColumn($tableName, 'year')) {
                    $query->where($tableName . '.year', $year);
                } elseif (\Illuminate\Support\Facades\Schema::hasColumn($tableName, 'date')) {
                    $query->whereYear($tableName . '.date', $year);
                } elseif (\Illuminate\Support\Facades\Schema::hasColumn($tableName, 'date_debut')) {
                    $query->whereYear($tableName . '.date_debut', $year);
                }
                
                if ($request->has('month') && $request->month !== 'all' && $request->month !== '') {
                    $month = $request->month;
                    if (\Illuminate\Support\Facades\Schema::hasColumn($tableName, 'month')) {
                        $query->where($tableName . '.month', $month);
                    } elseif (\Illuminate\Support\Facades\Schema::hasColumn($tableName, 'date')) {
                        $query->whereMonth($tableName . '.date', $month);
                    } elseif (\Illuminate\Support\Facades\Schema::hasColumn($tableName, 'date_reference')) {
                        $query->whereMonth($tableName . '.date_reference', $month);
                    } elseif (\Illuminate\Support\Facades\Schema::hasColumn($tableName, 'date_debut')) {
                        $query->whereMonth($tableName . '.date_debut', $month);
                    }
                }
            }

            if ($request->has('week_number') && $request->has('year') && $request->week_number !== ''
                && $request->year !== '' && $request->year !== 'all') {
                if (\Illuminate\Support\Facades\Schema::hasColumn($tableName, 'week_number')) {
                    $query->where($tableName . '.week_number', $request->week_number)
                          ->where($tableName . '.year', $request->year);
                }
            }
        }

        if ($weeklyLocationOnly && \Illuminate\Support\Facades\Schema::hasColumn($tableName, 'year')
            && \Illuminate\Support\Facades\Schema::hasColumn($tableName, 'week_number')) {
            $query->orderByDesc($tableName . '.year')->orderByDesc($tableName . '.week_number');
        }

        $perPage = 20;
        if ($weeklyLocationOnly || $statiqueLocationOnly || $pointNoirLocationOnly) {
            $perPage = 500;
        }

        return $query->paginate($perPage);
    }
    /**
     * Retrieve filtering metadata (Centres and Communes) for the unit context
     * @param Request $request Optional type (centre or centre_sr)
     * @return \Illuminate\Http\JsonResponse Map of available centres and communes
     */
    public function getFiltersMetadata(Request $request)
    {
        $uniteId = auth()->user()->unite_id;
        
        if ($uniteId) {
            $unite = \App\Models\Unite::with(['centres.communes', 'centreSrs'])->findOrFail($uniteId);
        } else {
            // For system admins, maybe return first unit or all units
            $unite = \App\Models\Unite::with(['centres.communes', 'centreSrs'])->first();
        }

        $type = $request->get('type', 'centre');

        if ($type === 'centre_sr') {
            $centres = $unite->centreSrs->map(fn($c) => [
                'id' => $c->id,
                'name' => $c->name
            ]);
            
            // Communes are usually linked to centres, keep them as is for now or filter if needed
            $communes = $unite->centres->flatMap->communes->unique('id')->map(fn($c) => [
                'id' => $c->id,
                'name' => $c->name
            ])->values();
        } else {
            $centres = $unite->centres->map(function ($centre) {
                return [
                    'id' => $centre->id,
                    'name' => $centre->name,
                    'communes' => $centre->communes->map(fn($commune) => [
                        'id' => $commune->id,
                        'name' => $commune->name
                    ])->values(),
                ];
            })->values();

            $communes = $unite->centres
                ->flatMap(function ($centre) {
                    return $centre->communes->map(fn($commune) => [
                        'id' => $commune->id,
                        'name' => $commune->name,
                        'centre_id' => $centre->id,
                    ]);
                })
                ->groupBy('id')
                ->map(function ($communeGroup) {
                    $first = $communeGroup->first();
                    return [
                        'id' => $first['id'],
                        'name' => $first['name'],
                        'centre_ids' => $communeGroup->pluck('centre_id')->unique()->values(),
                    ];
                })
                ->values();
        }

        return response()->json([
            'centres' => $centres,
            'communes' => $communes
        ]);
    }
}
