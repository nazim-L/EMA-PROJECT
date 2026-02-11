<?php

namespace App\Http\Controllers\Api\V1\Centre;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V1\Centre\UpdateDailyInterventionsRequest;
use App\Http\Traits\ApiResponse;
use App\Models\CentreCommuneDaily;
use App\Services\DailySubmissionService;
use Illuminate\Support\Facades\Auth;

class DailyInterventionsController extends Controller
{
    use ApiResponse;

    protected $submissionService;

    public function __construct(DailySubmissionService $submissionService)
    {
        $this->submissionService = $submissionService;
    }

    public function show($dailyId)
    {
        $daily = CentreCommuneDaily::with('interventions')->findOrFail($dailyId);
        $this->authorize('view', $daily);

        return $this->success($daily->interventions);
    }

    public function update(UpdateDailyInterventionsRequest $request, $dailyId)
    {
        $daily = CentreCommuneDaily::findOrFail($dailyId);
        $this->authorize('update', $daily);

        $daily = $this->submissionService->submit(
            [
                'commune_id' => $daily->commune_id,
                'date' => $daily->date,
                'interventions' => $request->validated()
            ],
            Auth::id(),
            Auth::user()->centre_id
        );

        return $this->success($daily->interventions, 'Interventions updated');
    }
}
