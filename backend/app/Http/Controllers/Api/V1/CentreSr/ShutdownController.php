<?php

namespace App\Http\Controllers\Api\V1\CentreSr;

use App\Http\Controllers\Controller;
use App\Http\Traits\ApiResponse;
use App\Services\CentreSr\SrShutdownService;
use App\Http\Requests\Api\V1\CentreSr\StoreShutdownRequest;
use App\Models\SrShutdown;
use Illuminate\Http\Request;

class ShutdownController extends Controller
{
    use ApiResponse;

    protected $service;

    public function __construct(SrShutdownService $service)
    {
        $this->service = $service;
    }

    /**
     * List shutdowns (active and history), optionally filtered by month/year.
     */
    public function index(Request $request)
    {
        $sr_id = $request->get('sr_id');
        $month = $request->get('month');
        $year = $request->get('year');
        $user = auth()->user();

        $query = SrShutdown::with('sr:id,name,location'); // eager load minimal SR data

        // If filtering by mont/year, show shutdowns that were ACTIVE during that month
        if ($month && $year) {
            $startDate = \Carbon\Carbon::createFromDate($year, $month, 1)->startOfDay();
            $endDate = $startDate->copy()->endOfMonth();

            $query->where(function($q) use ($startDate, $endDate) {
                // Starts before end of month AND (ends after start of month OR is still active)
                $q->where('start_date', '<=', $endDate)
                  ->where(function($sub) use ($startDate) {
                      $sub->where('end_date', '>=', $startDate)
                          ->orWhereNull('end_date');
                  });
            });
        }

        if ($sr_id) {
            $query->where('sr_id', $sr_id);
        } else {
            // Scope to user's centre
             $query->whereHas('sr', function($q) use ($user) {
                $q->where('centre_sr_id', $user->centre_sr_id);
            });
        }

        return $this->success($query->latest('start_date')->get());
    }

    /**
     * Declare a shutdown.
     */
    public function store(StoreShutdownRequest $request)
    {
        try {
            $shutdown = $this->service->declareShutdown($request->validated());
            return $this->success($shutdown, 'Arrêt déclaré', 201);
        } catch (\Exception $e) {
            return $this->error($e->getMessage(), [], 400);
        }
    }

    /**
     * Close a shutdown (Restart).
     */
    public function close(Request $request, $id)
    {
        $shutdown = SrShutdown::findOrFail($id);
        
        $validated = $request->validate([
            'end_date' => 'required|date|after_or_equal:' . $shutdown->start_date,
        ]);

        try {
            $shutdown = $this->service->closeShutdown($shutdown, $validated['end_date']);
            return $this->success($shutdown, 'Arrêt clôturé (Remise en service)');
        } catch (\Exception $e) {
            return $this->error($e->getMessage(), [], 400);
        }
    }
}
