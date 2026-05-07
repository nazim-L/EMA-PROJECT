<?php

namespace App\Http\Controllers\Api\V1\Centre;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V1\Centre\StoreDailyHeaderRequest;
use App\Http\Traits\ApiResponse;
use App\Models\CentreCommuneDaily;
use App\Services\DailySubmissionService;
use App\Services\DigitalSignatureService;
use App\Services\AuditLogService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use App\Events\RecordSubmitted;

class DailyHeaderController extends Controller
{
    use ApiResponse;

    protected $submissionService;
    protected $signatureService;
    protected $auditService;

    public function __construct(
        DailySubmissionService $submissionService,
        DigitalSignatureService $signatureService,
        AuditLogService $auditService
    ) {
        $this->submissionService = $submissionService;
        $this->signatureService = $signatureService;
        $this->auditService = $auditService;
    }

    public function show(Request $request, $communeId)
    {
        $date = $request->query('date');
        if (!$date) return $this->error('Date is required.', [], 400);

        $daily = CentreCommuneDaily::with(['interventions', 'travaux', 'frais'])
            ->where('centre_id', Auth::user()->centre_id)
            ->where('commune_id', $communeId)
            ->where('date', $date)
            ->first();

        if (!$daily) {
            // On retourne 200 avec null pour éviter l'erreur 404 rouge bloquante dans la console du navigateur.
            // Le frontend (useDailyData) comprendra que null signifie "pas encore de données pour cette date".
            return $this->success(null, 'Daily record not found.', 200);
        }

        $this->authorize('view', $daily);

        return $this->success($daily);
    }

    public function store(StoreDailyHeaderRequest $request, $communeId)
    {
        $exists = CentreCommuneDaily::where('centre_id', Auth::user()->centre_id)
            ->where('commune_id', $communeId)
            ->where('date', $request->date)
            ->exists();

        if ($exists) {
            return $this->error('Daily header already exists for this date.', [], 409);
        }

        // Use Service for Transactional Safety even for simple create
        $daily = $this->submissionService->submit(
            ['date' => $request->date, 'commune_id' => $communeId],
            Auth::id(),
            Auth::user()->centre_id
        );

        return $this->success($daily, 'Daily header created', 201);
    }

    /**
     * Submit and sign a daily report.
     * Makes the report immutable and officially traceable.
     * 
     * @param int $id
     * @return \Illuminate\Http\JsonResponse
     */
    public function submit($id)
    {
        $user = Auth::user();
        if (!$user instanceof \App\Models\User) {
            return $this->error('Utilisateur non authentifié ou type invalide.', [], 401);
        }
        
        // Find and verify ownership
        $daily = CentreCommuneDaily::findOrFail($id);

        $this->authorize('update', $daily);

        // Check if already signed
        if ($this->signatureService->isReportSigned($daily)) {
            return $this->error('Ce rapport a déjà été soumis et ne peut plus être modifié', [], 400);
        }

        try {
            // Sign the report
            $daily = $this->signatureService->signReport($daily, $user);

            // Log the submission
            $this->auditService->logSubmit($daily, $user);

            // 🚀 Trigger consolidation to Unité (Level 2)
            if ($daily->interventions) {
                event(new RecordSubmitted($daily->interventions, 'centre'));
            }
            if ($daily->travaux) {
                event(new RecordSubmitted($daily->travaux, 'centre'));
            }
            if ($daily->frais) {
                event(new RecordSubmitted($daily->frais, 'centre'));
            }

            return $this->success([
                'daily' => $daily->fresh(['interventions', 'travaux', 'frais']),
                'signature' => $this->signatureService->getSignatureInfo($daily),
            ], 'Rapport quotidien soumis avec succès');

        } catch (\Exception $e) {
            return $this->error($e->getMessage(), [], 400);
        }
    }
}
