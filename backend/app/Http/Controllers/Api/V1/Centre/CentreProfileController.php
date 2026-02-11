<?php

namespace App\Http\Controllers\Api\V1\Centre;

use App\Http\Controllers\Controller;
use App\Services\CentreOnboardingService;
use App\Services\CentreReadinessService;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

/**
 * CentreProfileController
 * 
 * Manages centre profile, onboarding, and readiness score.
 * 
 * Routes:
 * - GET /api/v1/centre/profile
 * - POST /api/v1/centre/profile/localization
 * - POST /api/v1/centre/profile/complete-onboarding
 * - GET /api/v1/centre/readiness
 */
class CentreProfileController extends Controller
{
    public function __construct(
        private CentreOnboardingService $onboardingService,
        private CentreReadinessService $readinessService
    ) {}

    /**
     * Get centre profile and onboarding status.
     * 
     * @param Request $request
     * @return JsonResponse
     */
    public function getProfile(Request $request): JsonResponse
    {
        $user = $request->user();
        $centreId = $user->centre_id;

        if (!$centreId) {
            return response()->json([
                'success' => false,
                'message' => 'Utilisateur non rattaché à un centre',
            ], 400);
        }

        $centre = $user->centre()->with('profile')->first();
        $onboardingStatus = $this->onboardingService->getOnboardingStatus($centreId);

        return response()->json([
            'success' => true,
            'data' => [
                'centre' => [
                    'id' => $centre->id,
                    'name' => $centre->name,
                    'wilaya_code' => $centre->wilaya_code,
                    'wilaya_name' => $centre->wilaya_name,
                ],
                'profile' => $centre->profile,
                'onboarding' => $onboardingStatus,
            ],
        ]);
    }

    /**
     * Update centre GPS localization.
     * 
     * @param Request $request
     * @return JsonResponse
     */
    public function updateLocalization(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'latitude' => 'required|numeric|between:-90,90',
            'longitude' => 'required|numeric|between:-180,180',
            'address' => 'nullable|string|max:255',
        ]);

        $user = $request->user();
        $centreId = $user->centre_id;

        if (!$centreId) {
            return response()->json([
                'success' => false,
                'message' => 'Utilisateur non rattaché à un centre',
            ], 400);
        }

        $profile = $this->onboardingService->updateLocalization($centreId, $validated);

        return response()->json([
            'success' => true,
            'message' => 'Localisation mise à jour avec succès',
            'data' => $profile,
        ]);
    }

    /**
     * Mark onboarding as completed.
     * 
     * @param Request $request
     * @return JsonResponse
     */
    public function completeOnboarding(Request $request): JsonResponse
    {
        $user = $request->user();
        $centreId = $user->centre_id;

        if (!$centreId) {
            return response()->json([
                'success' => false,
                'message' => 'Utilisateur non rattaché à un centre',
            ], 400);
        }

        try {
            $profile = $this->onboardingService->markCompleted($centreId, $user->id);

            return response()->json([
                'success' => true,
                'message' => 'Onboarding complété avec succès',
                'data' => $profile,
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage(),
            ], 400);
        }
    }

    /**
     * Get centre readiness score.
     * 
     * @param Request $request
     * @return JsonResponse
     */
    public function getReadinessScore(Request $request): JsonResponse
    {
        $user = $request->user();
        $centreId = $user->centre_id;

        if (!$centreId) {
            return response()->json([
                'success' => false,
                'message' => 'Utilisateur non rattaché à un centre',
            ], 400);
        }

        $readiness = $this->readinessService->calculate($centreId);

        return response()->json([
            'success' => true,
            'data' => $readiness,
        ]);
    }
}
