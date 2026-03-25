<?php

namespace App\Http\Controllers\Api\V1\Zone;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use App\Models\Unite;
use App\Models\ZoneBilanStatus;
use Illuminate\Support\Facades\DB;

class BilanController extends Controller
{
    /**
     * Submit Zone Bilan to DG
     */
    public function submitToDG(Request $request)
    {
        $request->validate([
            'month' => 'required|integer|min:1|max:12',
            'year' => 'required|integer|min:2020',
        ]);

        $month = $request->month;
        $year = $request->year;
        $user = Auth::user();
        $zoneId = $user->zone_id;

        if (!$zoneId) {
            return response()->json(['message' => 'L\'utilisateur n\'est pas rattaché à une zone.'], 403);
        }

        $uniteIds = Unite::where('zone_id', $zoneId)->where('is_active', true)->pluck('id')->toArray();
        if (empty($uniteIds)) {
            return response()->json(['message' => 'Aucune unité active trouvée pour cette zone.'], 400);
        }

        // Critical tables that must be signed before submission to DG
        $criticalTables = [
            'u2_collecte_daily',
            'u2_couts_frais_centres',
            'u2_couts_frais_sr',
            'u2_couts_frais_step',
            'u2_sr_exploitation',
            'u2_points_noirs'
        ];

        foreach ($criticalTables as $table) {
            $query = DB::table($table)->whereIn('unite_id', $uniteIds);

            // Handle tables with different date column names
            if ($table === 'u2_collecte_daily') {
                $query->whereMonth('date_reference', $month)->whereYear('date_reference', $year);
            } elseif ($table === 'u2_points_noirs') {
                $query->whereMonth('date_debut', $month)->whereYear('date_debut', $year);
            } else {
                $query->where('month', $month)->where('year', $year);
            }

            $unsigned = $query->whereNotIn('status', ['signed', 'validated'])->count();
            
            if ($unsigned > 0) {
                $tableName = str_replace(['u2_', '_'], ['', ' '], $table);
                return response()->json([
                    'message' => "Validation refusée. Toutes les données de '{$tableName}' doivent être validées/signées par les unités avant la soumission par la Zone.",
                    'table' => $table
                ], 422);
            }
        }

        // Verify if all units have AT LEAST some data
        $signedRecordsCount = DB::table('u2_collecte_daily')
            ->whereIn('unite_id', $uniteIds)
            ->whereMonth('date_reference', $month)
            ->whereYear('date_reference', $year)
            ->where('status', 'signed')
            ->count();

        if ($signedRecordsCount === 0) {
            return response()->json([
                'message' => 'Aucune donnée trouvée pour la période sélectionnée.'
            ], 422);
        }

        // Mark Bilan as submitted to DG
        $status = ZoneBilanStatus::updateOrCreate(
            ['zone_id' => $zoneId, 'month' => $month, 'year' => $year],
            [
                'status' => 'submitted_to_dg',
                'submitted_by' => $user->id,
                'submitted_at' => now(),
                'locked_at' => now(),
            ]
        );

        return response()->json([
            'message' => 'Le Bilan Mensuel de la Zone a été envoyé à la Direction Générale avec succès.',
            'status' => $status
        ]);
    }

    /**
     * Get the submission status
     */
    public function getStatus(Request $request)
    {
        $request->validate([
            'month' => 'required|integer',
            'year' => 'required|integer',
        ]);

        $status = ZoneBilanStatus::where('zone_id', Auth::user()->zone_id)
            ->where('month', $request->month)
            ->where('year', $request->year)
            ->first();

        return response()->json([
            'isSubmitted' => $status && str_contains($status->status, 'submitted_to_dg'),
            'statusData' => $status
        ]);
    }
}
