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

        // Require 'signed' status on u2_collecte_daily as proxy for validation completion
        $unsignedRecordsCount = DB::table('u2_collecte_daily')
            ->whereIn('unite_id', $uniteIds)
            ->where('month', $month)
            ->where('year', $year)
            ->whereNotIn('status', ['signed'])
            ->count();
        
        if ($unsignedRecordsCount > 0) {
            return response()->json([
                'message' => 'Validation refusée. Toutes les unités doivent signer leur bilan avant la soumission par la Zone.'
            ], 422);
        }

        // Verify if all units have AT LEAST some data
        $signedRecordsCount = DB::table('u2_collecte_daily')
            ->whereIn('unite_id', $uniteIds)
            ->where('month', $month)
            ->where('year', $year)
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
