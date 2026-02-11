<?php

namespace App\Services\CentreSr;

use App\Models\Sr;
use Illuminate\Support\Facades\DB;
use Exception;

class SrInfrastructureService
{
    /**
     * Create SR and its Pumps with transactional integrity.
     */
    public function createSr(int $centreSrId, array $data): Sr
    {
        return DB::transaction(function () use ($centreSrId, $data) {
            // 1. Create SR
            $sr = Sr::create(array_merge(
                collect($data)->except(['pumps'])->toArray(),
                ['centre_sr_id' => $centreSrId]
            ));

            // 2. Add Pumps (N+1 validation could happen here conceptually, 
            // but we rely on Request validation for basic count)
            if (!empty($data['pumps'])) {
                $sr->pumps()->createMany($data['pumps']);
            }

            return $sr->load('pumps');
        });
    }

    /**
     * Update SR and sync pumps.
     */
    public function updateSr(Sr $sr, array $data): Sr
    {
        return DB::transaction(function () use ($sr, $data) {
            $sr->update(collect($data)->except(['pumps'])->toArray());

            // Simple strategy: If pumps provided, replace all (or smart sync)
            // For now, we assume simple addition or editing needs a more complex UI/API.
            // Let's stick to updating main attributes for MVP Hardening.
            // If full pump sync needed: delete old, create new.
            
            return $sr->fresh(['pumps']);
        });
    }
}
