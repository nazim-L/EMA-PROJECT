<?php

namespace App\Http\Controllers\Api\V1\DG;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Zone;
use App\Models\ZoneBilanStatus;
use Illuminate\Support\Facades\DB;

class ZonesController extends Controller
{
    /**
     * List all Zones with summary performance
     */
    public function index(Request $request)
    {
        $month = $request->get('month', date('n'));
        $year = $request->get('year', date('Y'));

        $zones = Zone::with(['unites'])->get();

        $data = $zones->map(function ($zone) use ($month, $year) {
            $status = ZoneBilanStatus::where('zone_id', $zone->id)
                ->where('month', $month)
                ->where('year', $year)
                ->first();

            // Aggregate some high-level stats per zone
            $uniteIds = $zone->unites->pluck('id');
            
            $collecte = DB::table('u2_collecte_daily')
                ->whereIn('unite_id', $uniteIds)
                ->whereMonth('date_reference', $month)
                ->whereYear('date_reference', $year)
                ->whereIn('status', ['validated', 'signed'])
                ->sum('volume_collecte_m3');

            return [
                'id' => $zone->id,
                'name' => $zone->name,
                'code' => $zone->code,
                'status' => $status ? $status->status : 'pending',
                'unite_count' => $zone->unites->count(),
                'collecte_volume' => (float)$collecte,
                'submitted_at' => $status ? $status->submitted_at : null
            ];
        });

        return response()->json($data);
    }

    /**
     * Detailed performance for a specific Zone
     */
    public function show(Request $request, $id)
    {
        $month = $request->get('month', date('n'));
        $year = $request->get('year', date('Y'));

        $zone = Zone::with(['unites'])->findOrFail($id);
        $status = ZoneBilanStatus::where('zone_id', $id)
            ->where('month', $month)
            ->where('year', $year)
            ->first();

        return response()->json([
            'zone' => $zone,
            'status' => $status,
            'period' => ['month' => $month, 'year' => $year]
        ]);
    }
}
