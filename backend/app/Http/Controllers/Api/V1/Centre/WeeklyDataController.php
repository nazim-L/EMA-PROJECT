<?php

namespace App\Http\Controllers\Api\V1\Centre;

use App\Http\Controllers\Controller;
use App\Http\Traits\ApiResponse;

use App\Services\WeeklyAggregationService;
use App\Services\DigitalSignatureService;
use App\Services\AuditLogService;
use App\Events\RecordSubmitted;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Carbon\Carbon;

class WeeklyDataController extends Controller
{
    use ApiResponse;

    protected $aggregationService;
    protected $signatureService;
    protected $auditService;

    public function __construct(
        WeeklyAggregationService $aggregationService,
        DigitalSignatureService $signatureService,
        AuditLogService $auditService
    ) {
        $this->aggregationService = $aggregationService;
        $this->signatureService = $signatureService;
        $this->auditService = $auditService;
    }

    public function show(Request $request)
    {
        $weekStart = $request->query('week_start');
        
        if (!$weekStart) return $this->error('week_start is required', [], 400);
        if (\Carbon\Carbon::parse($weekStart)->dayOfWeek !== \Carbon\Carbon::SATURDAY) {
             return $this->error('week_start must be a Saturday', [], 400);
        }

        $weekly = \App\Models\CentreWeekly::with(['preventive', 'curative'])
            ->where('centre_id', Auth::user()->centre_id)
            ->where('week_start', $weekStart)
            ->first();

        if (!$weekly) return $this->error('Weekly record not found', [], 404);
        
        return $this->success($weekly);
    }

    public function store(Request $request)
    {
        $request->validate(['reference_date' => 'required|date']);

        $weekly = $this->aggregationService->aggregate(
            Auth::user()->centre_id,
            $request->reference_date
        );

        return $this->success($weekly, 'Weekly data generated/updated at centre level');
    }
    
    public function updatePreventive(Request $request, $weeklyId)
    {
        $weekly = \App\Models\CentreWeekly::where('id', $weeklyId)
            ->where('centre_id', Auth::user()->centre_id)
            ->firstOrFail();

        $preventive = \App\Models\WeeklyPreventive::updateOrCreate(
            ['weekly_id' => $weekly->id],
            $request->all()
        );

        return $this->success($preventive, 'Données préventives mises à jour');
    }

    public function updateCurative(Request $request, $weeklyId)
    {
        \Illuminate\Support\Facades\Log::info('Curative request:', $request->all());

        $weekly = \App\Models\CentreWeekly::where('id', $weeklyId)
            ->where('centre_id', Auth::user()->centre_id)
            ->firstOrFail();

        $curative = \App\Models\WeeklyCurative::updateOrCreate(
            ['weekly_id' => $weekly->id],
            $request->all()
        );

        return $this->success($curative, 'Données curatives mises à jour');
    }

    /**
     * Submit and sign a weekly report.
     * Makes the report immutable and officially traceable.
     * 
     * @param Request $request
     * @param int $weeklyId
     * @return \Illuminate\Http\JsonResponse
     */
    public function submit(Request $request, $weeklyId)
    {
        $user = Auth::user();
        if (!$user instanceof \App\Models\User) {
            return $this->error('Utilisateur non authentifié ou type invalide.', [], 401);
        }
        
        // Verify ownership
        $weekly = \App\Models\CentreWeekly::where('id', $weeklyId)
            ->where('centre_id', $user->centre_id)
            ->firstOrFail();

        // Check if already signed
        if ($this->signatureService->isReportSigned($weekly)) {
            return $this->error('Ce rapport a déjà été soumis et ne peut plus être modifié', [], 400);
        }

        try {
            // Sign the report
            $weekly = $this->signatureService->signReport($weekly, $user);

            // Log the submission
            $this->auditService->logSubmit($weekly, $user);

            // 🚀 Trigger consolidation to Unité (Level 2)
            if ($weekly->preventive) {
                event(new RecordSubmitted($weekly->preventive, 'centre'));
            }
            if ($weekly->curative) {
                event(new RecordSubmitted($weekly->curative, 'centre'));
            }

            return $this->success([
                'weekly' => $weekly->fresh(['preventive', 'curative']),
                'signature' => $this->signatureService->getSignatureInfo($weekly),
            ], 'Rapport hebdomadaire soumis avec succès');

        } catch (\Exception $e) {
            return $this->error($e->getMessage(), [], 400);
        }
    }
}
