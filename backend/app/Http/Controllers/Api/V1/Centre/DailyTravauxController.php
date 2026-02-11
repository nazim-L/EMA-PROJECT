<?php

namespace App\Http\Controllers\Api\V1\Centre;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V1\Centre\UpdateDailyTravauxRequest;
use App\Http\Traits\ApiResponse;
use App\Models\CentreCommuneDaily;
use App\Services\DailySubmissionService;
use Illuminate\Support\Facades\Auth;

class DailyTravauxController extends Controller
{
    use ApiResponse;

    protected $submissionService;

    public function __construct(DailySubmissionService $submissionService)
    {
        $this->submissionService = $submissionService;
    }

    public function show($dailyId)
    {
        $daily = CentreCommuneDaily::with('travaux')->findOrFail($dailyId);
        $this->authorize('view', $daily);

        return $this->success($daily->travaux);
    }

    public function update(UpdateDailyTravauxRequest $request, $dailyId)
    {
        $daily = CentreCommuneDaily::findOrFail($dailyId);
        $this->authorize('update', $daily);

        $daily = $this->submissionService->submit(
            [
                'commune_id' => $daily->commune_id,
                'date' => $daily->date,
                'travaux' => $request->validated()
            ],
            Auth::id(),
            Auth::user()->centre_id
        );

        return $this->success($daily->travaux, 'Travaux updated');
    }
}
