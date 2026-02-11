<?php

namespace App\Services;

use App\Models\CentreCommuneDaily;
use App\Models\DailyInterventions;
use App\Models\DailyTravaux;
use App\Models\DailyFrais;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class DailySubmissionService
{
    /**
     * Submit or Update a daily record.
     * 
     * @param array $data payload containing 'date', 'commune_id', 'interventions', 'travaux', 'frais'
     * @param int $userId ID of the user submitting
     * @param int $centreId ID of the centre (scope)
     */
    public function submit(array $data, int $userId, int $centreId)
    {
        return DB::transaction(function () use ($data, $userId, $centreId) {
            
            // 1. Find or Create Header
            $daily = CentreCommuneDaily::firstOrCreate(
                [
                    'centre_id' => $centreId,
                    'commune_id' => $data['commune_id'],
                    'date' => $data['date']
                ],
                [
                    'status' => 'draft',
                    'is_locked' => false,
                    'created_by' => $userId
                ]
            );

            // 2. Security Check (if updating existing)
            if ($daily->is_locked) {
                throw ValidationException::withMessages(['daily' => 'Daily record is locked and cannot be modified.']);
            }
            if (!in_array($daily->status, ['draft', 'rejected'])) {
                 throw ValidationException::withMessages(['daily' => 'Daily record status prevents modification.']);
            }

            // 3. Update/Create Interventions
            if (isset($data['interventions'])) {
                DailyInterventions::updateOrCreate(
                    ['daily_id' => $daily->id],
                    $data['interventions']
                );
            }

            // 4. Update/Create Travaux
            if (isset($data['travaux'])) {
                DailyTravaux::updateOrCreate(
                    ['daily_id' => $daily->id],
                    $data['travaux']
                );
            }

            // 5. Update/Create Frais
            if (isset($data['frais'])) {
                DailyFrais::updateOrCreate(
                    ['daily_id' => $daily->id],
                    $data['frais']
                );
            }

            // 6. Handle Submission Status if requested
            if (isset($data['submit']) && $data['submit'] === true) {
                $daily->update(['status' => 'submitted']);
            }

            return $daily->load(['interventions', 'travaux', 'frais']);
        });
    }

    /**
     * Validate a daily record (Unit/Zone level action).
     */
    public function validate(int $dailyId, int $validatorId)
    {
        $daily = CentreCommuneDaily::findOrFail($dailyId);
        $daily->update([
            'status' => 'validated',
            'is_locked' => true,
            'validated_by' => $validatorId
        ]);
        return $daily;
    }

    /**
     * Reject a daily record.
     */
    public function reject(int $dailyId, int $validatorId)
    {
        $daily = CentreCommuneDaily::findOrFail($dailyId);
        $daily->update([
            'status' => 'rejected',
            'is_locked' => false, // Unlock for editing
            'validated_by' => $validatorId
        ]);
        return $daily;
    }
}
