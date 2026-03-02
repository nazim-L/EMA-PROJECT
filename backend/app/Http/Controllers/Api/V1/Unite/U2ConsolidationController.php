<?php

namespace App\Http\Controllers\Api\V1\Unite;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use App\Models\U2BaseModel;

class U2ConsolidationController extends Controller
{
    /**
     * Update a consolidated record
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
     * Update the status of a consolidated record.
     * Transitions: submitted -> validated or rejected
     *              validated -> signed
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
     * List consolidated records for the user's Unité.
     */
    public function index(Request $request, $modelClass)
    {
        $fullModelClass = "App\\Models\\Unite\\" . $modelClass;
        if (!class_exists($fullModelClass)) {
            return response()->json(['error' => 'Model not found'], 404);
        }

        $uniteId = auth()->user()->unite_id;
        $tableName = (new $fullModelClass)->getTable();
        $query = $fullModelClass::where($tableName . '.unite_id', $uniteId);

        // Add joins for names if it's a consolidation model
        if ($modelClass === 'U2CollecteDaily') {
            $query->select($tableName . '.*')
                  ->join('centre_commune_daily', $tableName . '.source_id', '=', 'centre_commune_daily.id')
                  ->join('centres', 'centre_commune_daily.centre_id', '=', 'centres.id')
                  ->join('communes', 'centre_commune_daily.commune_id', '=', 'communes.id')
                  ->addSelect('centres.name as centre_name', 'centres.sector as sector_name', 'communes.name as commune_name');
        }

        if ($modelClass === 'U2CollecteStatique') {
            $query->select($tableName . '.*')
                  ->join('centre_commune_statics', $tableName . '.source_id', '=', 'centre_commune_statics.id')
                  ->join('centres', 'centre_commune_statics.centre_id', '=', 'centres.id')
                  ->join('communes', 'centre_commune_statics.commune_id', '=', 'communes.id')
                  ->addSelect(
                      'centres.name as centre_name', 
                      'centre_commune_statics.secteur_assainissement as sector_name', 
                      'communes.name as commune_name'
                  );
        }

        if ($modelClass === 'U2PointNoir' || (strpos($modelClass, 'PointNoir') !== false)) {
            $query->select($tableName . '.*')
                  ->join('point_noirs', $tableName . '.source_id', '=', 'point_noirs.id')
                  ->join('centres', 'point_noirs.centre_id', '=', 'centres.id')
                  ->join('communes', 'point_noirs.commune_id', '=', 'communes.id')
                  ->addSelect('centres.name as centre_name', 'communes.name as commune_name');

            if ($request->has('centre_id') && $request->centre_id !== 'all') {
                $query->where('point_noirs.centre_id', $request->centre_id);
            }
        }

        if (strpos($modelClass, 'Weekly') !== false) {
            $query->select($tableName . '.*')
                  ->join('centre_weekly', $tableName . '.weekly_id', '=', 'centre_weekly.id')
                  ->join('centres', 'centre_weekly.centre_id', '=', 'centres.id')
                  ->addSelect('centres.name as centre_name');

            if ($request->has('centre_id') && $request->centre_id !== 'all') {
                $query->where('centre_weekly.centre_id', $request->centre_id);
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
                // These have u2_sr_statique_id → join via u2_sr_statique → srs → centre_sr
                $query->join('u2_sr_statique', $tableName . '.u2_sr_statique_id', '=', 'u2_sr_statique.id')
                      ->addSelect('u2_sr_statique.nom_sr as nom_sr', 'u2_sr_statique.localisation as localisation');
                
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

        if ($request->has('commune') && $request->commune !== 'all') {
            if (\Illuminate\Support\Facades\Schema::hasColumn($tableName, 'commune')) {
                $query->where($tableName . '.commune', $request->commune);
            }
        }

        if ($request->has('nature') && $request->nature !== 'all') {
            if (\Illuminate\Support\Facades\Schema::hasColumn($tableName, 'nature')) {
                $query->where($tableName . '.nature', 'like', '%' . $request->nature . '%');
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
                    // Fallback search columns
                    $columns = ['nature', 'agglomeration', 'adresse', 'designation_operation', 'step_sr_name'];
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

        if ($request->has('year') && $request->year !== '') {
            $query->where($tableName . '.year', $request->year);
            if ($request->has('month') && $request->month !== 'all' && $request->month !== '') {
                $query->where($tableName . '.month', $request->month);
            }
        }

        if ($request->has('week_number') && $request->has('year')) {
            $query->where($tableName . '.week_number', $request->week_number)->where($tableName . '.year', $request->year);
        }

        return $query->paginate(20);
    }
    /**
     * Get filtering metadata (centres, communes) for the Unité.
     */
    public function getFiltersMetadata()
    {
        $uniteId = auth()->user()->unite_id;
        $unite = \App\Models\Unite::with(['centres.communes'])->findOrFail($uniteId);

        $centres = $unite->centres->map(fn($c) => [
            'id' => $c->id,
            'name' => $c->name
        ]);

        $communes = $unite->centres->flatMap->communes->unique('id')->map(fn($c) => [
            'id' => $c->id,
            'name' => $c->name
        ])->values();

        return response()->json([
            'centres' => $centres,
            'communes' => $communes
        ]);
    }
}
