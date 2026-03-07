<?php

namespace App\Http\Controllers\Api\V1\Centre;

use App\Http\Controllers\Controller;
use App\Http\Traits\ApiResponse;
use App\Models\CentreCommuneDaily;
use App\Models\Commune;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class DailyConsolidatedController extends Controller
{
    use ApiResponse;

    /**
     * Get consolidated daily data for all communes of the authenticated centre.
     *
     * @param Request $request
     * @return \Illuminate\Http\JsonResponse
     */
    public function index(Request $request)
    {
        $request->validate([
            'date' => 'required|date'
        ]);

        $centreId = Auth::user()->centre_id;
        $date = $request->query('date');

        // 1. Get all communes with their statics for this centre
        $communes = Commune::with('statics')->where('centre_id', $centreId)->get();

        // 2. Get daily records for this date
        $dailyRecords = CentreCommuneDaily::with(['interventions', 'travaux', 'frais'])
            ->where('centre_id', $centreId)
            ->where('date', $date)
            ->get()
            ->keyBy('commune_id');

        // 3. Merge data
        $consolidatedData = $communes->map(function ($commune) use ($dailyRecords) {
            $daily = $dailyRecords->get($commune->id);
            return [
                'commune_id' => $commune->id,
                'commune_name' => $commune->name,
                'statics' => $commune->statics,
                'daily_data' => $daily,
                'is_signed' => $daily ? !is_null($daily->signature_hash) : false
            ];
        })->values();

        return $this->success($consolidatedData);
    }
}
