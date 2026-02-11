<?php

namespace App\Services;

use App\Models\Centre;
use App\Models\CentreProfile;
use App\Models\CentreCommuneStatics;
use Illuminate\Support\Facades\DB;

/**
 * CentreOnboardingService
 * 
 * Manages the onboarding process for new centres.
 * Tracks completion status based on:
 * - At least 1 commune configured
 * - Static infrastructure data entered
 * - GPS localization validated
 */
class CentreOnboardingService
{
    /**
     * Check if onboarding is complete for a centre.
     * 
     * @param int $centreId
     * @return bool
     */
    public function checkCompletion(int $centreId): bool
    {
        $centre = Centre::with(['profile', 'communes'])->findOrFail($centreId);
        
        // Requirement 1: At least one commune configured
        $hasCommunes = $centre->communes()->count() > 0;
        
        // Requirement 2: IGNORED for now to prevent deadlock (User enters statics AFTER onboarding)
        // $hasStaticData = CentreCommuneStatics::where('centre_id', $centreId)->exists();
        
        // Requirement 3: GPS localization validated
        $hasLocalization = $centre->profile && $centre->profile->hasLocalization();
        
        return $hasCommunes && $hasLocalization;
    }

    /**
     * Mark onboarding as completed.
     * 
     * @param int $centreId
     * @param int $userId
     * @return CentreProfile
     * @throws \Exception
     */
    public function markCompleted(int $centreId, int $userId): CentreProfile
    {
        if (!$this->checkCompletion($centreId)) {
            throw new \Exception('Onboarding requirements not met. Please complete all steps.');
        }

        $profile = CentreProfile::firstOrCreate(['centre_id' => $centreId]);
        
        $profile->update([
            'onboarding_completed' => true,
            'onboarding_completed_at' => now(),
            'onboarding_completed_by' => $userId,
        ]);

        return $profile->fresh();
    }

    /**
     * Update GPS localization for a centre.
     * 
     * @param int $centreId
     * @param array $data ['latitude', 'longitude', 'address']
     * @return CentreProfile
     */
    public function updateLocalization(int $centreId, array $data): CentreProfile
    {
        $profile = CentreProfile::firstOrCreate(['centre_id' => $centreId]);
        
        $updateData = [];
        
        if (isset($data['latitude'])) {
            $updateData['latitude'] = $data['latitude'];
        }
        
        if (isset($data['longitude'])) {
            $updateData['longitude'] = $data['longitude'];
        }
        
        if (isset($data['address'])) {
            $updateData['address'] = $data['address'];
        }
        
        // Mark as validated if both coordinates are provided
        if (isset($data['latitude']) && isset($data['longitude'])) {
            $updateData['localization_validated_at'] = now();
        }
        
        $profile->update($updateData);
        
        return $profile->fresh();
    }

    /**
     * Get detailed onboarding status for a centre.
     * 
     * @param int $centreId
     * @return array
     */
    public function getOnboardingStatus(int $centreId): array
    {
        $centre = Centre::with(['profile', 'communes'])->findOrFail($centreId);
        
        $hasCommunes = $centre->communes()->count() > 0;
        $communesCount = $centre->communes()->count();
        
        $hasStaticData = CentreCommuneStatics::where('centre_id', $centreId)->exists();
        $staticDataCount = CentreCommuneStatics::where('centre_id', $centreId)->count();
        
        $hasLocalization = $centre->profile && $centre->profile->hasLocalization();
        
        $isComplete = $hasCommunes && $hasStaticData && $hasLocalization;
        
        return [
            'is_complete' => $isComplete,
            'completed_at' => $centre->profile?->onboarding_completed_at,
            'completed_by' => $centre->profile?->completedBy,
            'steps' => [
                'communes' => [
                    'completed' => $hasCommunes,
                    'count' => $communesCount,
                    'message' => $hasCommunes 
                        ? "{$communesCount} commune(s) configurée(s)" 
                        : "Aucune commune configurée",
                ],
                'static_data' => [
                    'completed' => $hasStaticData,
                    'count' => $staticDataCount,
                    'message' => $hasStaticData 
                        ? "{$staticDataCount} fiche(s) statique(s) créée(s)" 
                        : "Aucune donnée statique",
                ],
                'localization' => [
                    'completed' => $hasLocalization,
                    'latitude' => $centre->profile?->latitude,
                    'longitude' => $centre->profile?->longitude,
                    'address' => $centre->profile?->address,
                    'message' => $hasLocalization 
                        ? "Localisation validée" 
                        : "Localisation non définie",
                ],
            ],
            'next_steps' => $this->getNextSteps($hasCommunes, $hasStaticData, $hasLocalization),
        ];
    }

    /**
     * Get recommended next steps for onboarding.
     * 
     * @param bool $hasCommunes
     * @param bool $hasStaticData
     * @param bool $hasLocalization
     * @return array
     */
    private function getNextSteps(bool $hasCommunes, bool $hasStaticData, bool $hasLocalization): array
    {
        $steps = [];
        
        if (!$hasCommunes) {
            $steps[] = "Configurer au moins une commune";
        }
        
        if (!$hasStaticData) {
            $steps[] = "Saisir les données statiques d'infrastructure";
        }
        
        if (!$hasLocalization) {
            $steps[] = "Valider la localisation GPS du centre";
        }
        
        if (empty($steps)) {
            $steps[] = "Finaliser l'onboarding";
        }
        
        return $steps;
    }

    /**
     * Ensure a centre has a profile record.
     * Called automatically when a centre is created.
     * 
     * @param int $centreId
     * @return CentreProfile
     */
    public function ensureProfileExists(int $centreId): CentreProfile
    {
        return CentreProfile::firstOrCreate(['centre_id' => $centreId]);
    }
}
