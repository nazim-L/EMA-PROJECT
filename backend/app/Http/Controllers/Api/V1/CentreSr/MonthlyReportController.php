<?php

namespace App\Http\Controllers\Api\V1\CentreSr;

use App\Http\Controllers\Controller;
use App\Http\Traits\ApiResponse;
use App\Services\CentreSr\SrReportingService;
use App\Services\U2SubmissionService;
use App\Http\Requests\Api\V1\CentreSr\StoreExploitationRequest;
use App\Http\Requests\Api\V1\CentreSr\StoreCostsRequest;
use App\Http\Requests\Api\V1\CentreSr\StoreHighlightsRequest;
use App\Models\SrExploitation;
use App\Models\SrCost;
use App\Models\SrHighlight;
use App\Models\Sr;
use App\Models\SrShutdown;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Carbon;

class MonthlyReportController extends Controller
{
    use ApiResponse;

    protected $service;
    protected $u2Service;

    public function __construct(SrReportingService $service, U2SubmissionService $u2Service)
    {
        $this->service = $service;
        $this->u2Service = $u2Service;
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

        $shutdowns = SrShutdown::where(function($q) use ($month, $year) {
            $startDate = Carbon::createFromDate($year, $month, 1)->startOfDay();
            $endDate = $startDate->copy()->endOfMonth();
            $q->where('start_date', '<=', $endDate)
              ->where(function($sub) use ($startDate) {
                  $sub->where('end_date', '>=', $startDate)
                      ->orWhereNull('end_date');
              });
        })->whereHas('sr', fn($q) => $q->where('centre_sr_id', $user->centre_sr_id))
        ->with('sr:id,name,code')
        ->get();

        $srs = Sr::where('centre_sr_id', $user->centre_sr_id)
            ->with('pumps')
            ->get();

        $highlights = SrHighlight::where('month', $month)
            ->where('year', $year)
            ->where('centre_sr_id', $user->centre_sr_id)
            ->first();

        return $this->success([
            'month' => $month,
            'year' => $year,
            'exploitations' => $exploitations,
            'costs' => $costs,
            'highlights' => $highlights,
            'shutdowns' => $shutdowns,
            'srs' => $srs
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

    public function submit(Request $request)
    {
        $user = Auth::user();
        if (!$user->centre_sr_id) return $this->error('Non autorisé', [], 403);

        $month = $request->input('month');
        $year = $request->input('year');

        if (!$month || !$year) {
            return $this->error('Mois et année requis');
        }

        $highlight = SrHighlight::where('centre_sr_id', $user->centre_sr_id)
            ->where('month', $month)
            ->where('year', $year)
            ->first();

        if (!$highlight) {
            // Create a record if it doesn't exist, just to mark as submitted
            $highlight = SrHighlight::create([
                'centre_sr_id' => $user->centre_sr_id,
                'month' => $month,
                'year' => $year,
            ]);
        }

        /* 
    if ($highlight->submitted_at) {
        return $this->error('Ce rapport a déjà été envoyé à l\'unité');
    }
    */

        $highlight->update([
            'submitted_at' => now(),
            'signature' => 'SIG-' . strtoupper(bin2hex(random_bytes(4))) . '-' . $user->id
        ]);

        // 🔗 Re-trigger consolidation to update the L2 record with new signature/submitted_at
        try {
            $u2Service = app(\App\Services\U2SubmissionService::class);
            $u2Service->consolidate($highlight, 'centre_sr');
        } catch (\Exception $e) {
            \Illuminate\Support\Facades\Log::warning("U2 consolidation failed for Highlight #{$highlight->id}: " . $e->getMessage());
        }

        return $this->success($highlight, 'Rapport envoyé avec succès à l\'unité');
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
        $user = Auth::user();
        if (!$user->centre_sr_id) return $this->error('Non autorisé', [], 403);

        $validated = $request->validated();

        // Delete old L2 record to allow re-consolidation
        $oldHighlight = SrHighlight::where('centre_sr_id', $user->centre_sr_id)
            ->where('month', $validated['month'])
            ->where('year', $validated['year'])
            ->first();

        if ($oldHighlight) {
            \App\Models\Unite\U2SrHighlight::where('source_id', $oldHighlight->id)
                ->where('source_level', 'centre_sr')
                ->delete();
        }

        $highlights = SrHighlight::updateOrCreate(
            ['centre_sr_id' => $user->centre_sr_id, 'month' => $validated['month'], 'year' => $validated['year']],
            collect($validated)->only(['transferred_srs', 'declassed_srs', 'relocated_srs', 'rehabilitation_data'])->toArray()
        );

        // 🔗 Consolidate to Unité level (L2)
        try {
            $this->u2Service->consolidate($highlights, 'centre_sr');
        } catch (\Throwable $e) {
            Log::warning("U2 consolidation failed for SrHighlight #{$highlights->id}: " . $e->getMessage());
        }

        return $this->success($highlights, 'Faits marquants enregistrés');
    }
}
