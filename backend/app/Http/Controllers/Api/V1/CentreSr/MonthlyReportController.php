<?php

namespace App\Http\Controllers\Api\V1\CentreSr;

use App\Http\Controllers\Controller;
use App\Http\Traits\ApiResponse;
use App\Services\CentreSr\SrReportingService;
use App\Http\Requests\Api\V1\CentreSr\StoreExploitationRequest;
use App\Http\Requests\Api\V1\CentreSr\StoreCostsRequest;
use App\Http\Requests\Api\V1\CentreSr\StoreHighlightsRequest;
use App\Models\SrExploitation;
use App\Models\SrCost;
use App\Models\SrHighlight;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class MonthlyReportController extends Controller
{
    use ApiResponse;

    protected $service;

    public function __construct(SrReportingService $service)
    {
        $this->service = $service;
    }

    public function index(Request $request)
    {
        $user = Auth::user();
        $month = $request->get('month', now()->month);
        $year = $request->get('year', now()->year);

        if (!$user->centre_sr_id) {
            return $this->error('Utilisateur non rattaché', [], 403);
        }

        // Optimised Loading
        $exploitations = SrExploitation::where('month', $month)
            ->where('year', $year)
            ->whereHas('sr', fn($q) => $q->where('centre_sr_id', $user->centre_sr_id))
            ->with('sr:id,name,code')
            ->get();

        $costs = SrCost::where('month', $month)
            ->where('year', $year)
            ->whereHas('sr', fn($q) => $q->where('centre_sr_id', $user->centre_sr_id))
            ->with('sr:id,name,code')
            ->get();

        $highlights = SrHighlight::where('centre_sr_id', $user->centre_sr_id)
            ->where('month', $month)
            ->where('year', $year)
            ->first();

        return $this->success([
            'month' => $month,
            'year' => $year,
            'exploitations' => $exploitations,
            'costs' => $costs,
            'highlights' => $highlights
        ]);
    }

    public function storeExploitation(StoreExploitationRequest $request)
    {
        try {
            $validated = $request->validated();
            $results = [];
            foreach ($validated['data'] as $item) {
                $results[] = $this->service->submitExploitation($item);
            }
            return $this->success($results, 'Données enregistrées');
        } catch (\Exception $e) {
            return $this->error($e->getMessage());
        }
    }

    public function storeCosts(StoreCostsRequest $request)
    {
        try {
            $validated = $request->validated();
            $results = [];
            foreach ($validated['data'] as $item) {
                $results[] = $this->service->submitCosts($item);
            }
            return $this->success($results, 'Coûts enregistrés');
        } catch (\Exception $e) {
            return $this->error($e->getMessage());
        }
    }

    public function storeHighlights(StoreHighlightsRequest $request)
    {
        // Highlights logic is simple enough to keep here or move to service if it grows
        $user = Auth::user();
        if (!$user->centre_sr_id) return $this->error('Non autorisé', [], 403);

        $validated = $request->validated();
        
        $highlights = SrHighlight::updateOrCreate(
            ['centre_sr_id' => $user->centre_sr_id, 'month' => $validated['month'], 'year' => $validated['year']],
            collect($validated)->only(['transferred_srs', 'declassed_srs', 'relocated_srs', 'rehabilitation_data'])->toArray()
        );

        return $this->success($highlights, 'Faits marquants enregistrés');
    }
}
