<?php

namespace App\Services\CentreSr;

use App\Models\Sr;
use App\Services\U2SubmissionService;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Exception;

class SrInfrastructureService
{
    public function __construct(protected U2SubmissionService $u2Service) {}

    /**
     * Create SR and its Pumps with transactional integrity.
     */
    public function createSr(int $centreSrId, array $data): Sr
    {
        $sr = DB::transaction(function () use ($centreSrId, $data) {
            // 1. Create SR
            $sr = Sr::create(array_merge(
                collect($data)->except(['pumps'])->toArray(),
                ['centre_sr_id' => $centreSrId]
            ));

            // 2. Add Pumps
            if (!empty($data['pumps'])) {
                $sr->pumps()->createMany($data['pumps']);
            }

            return $sr->load('pumps');
        });

        // 🔗 Consolidate SR static data to Unité level (L2)
        try {
            $this->u2Service->consolidate($sr, 'centre_sr');
        } catch (\Throwable $e) {
            Log::warning("U2 consolidation failed for Sr #{$sr->id}: " . $e->getMessage());
        }

        return $sr;
    }

    /**
     * Update SR and sync pumps.
     */
    public function updateSr(Sr $sr, array $data): Sr
    {
        $sr = DB::transaction(function () use ($sr, $data) {
            $sr->update(collect($data)->except(['pumps'])->toArray());
            
            if (isset($data['pumps'])) {
                $sr->pumps()->delete(); // Clear old pumps
                $sr->pumps()->createMany($data['pumps']); // Insert new ones
            }
            
            return $sr->fresh(['pumps']);
        });

        // 🔗 Re-consolidate updated SR to Unité level (L2)
        // This updates the U2SrStatique with the latest values
        try {
            // Remove existing L2 record to force re-consolidation
            \App\Models\Unite\U2SrStatique::where('source_id', $sr->id)
                ->where('source_level', 'centre_sr')
                ->delete();
            $this->u2Service->consolidate($sr, 'centre_sr');
        } catch (\Throwable $e) {
            Log::warning("U2 re-consolidation failed for Sr #{$sr->id}: " . $e->getMessage());
        }

        return $sr;
    }
}
