<?php

namespace App\Services\CentreSr;

use App\Models\SrShutdown;
use App\Models\Sr;
use Exception;

class SrShutdownService
{
    public function declareShutdown(array $data): SrShutdown
    {
        // Business Rule: Check if already shutdown?
        $active = SrShutdown::where('sr_id', $data['sr_id'])
            ->whereNull('end_date')
            ->exists();
            
        if ($active) {
            throw new Exception("Cette station est déjà à l'arrêt.");
        }

        // $actions = isset($data['actions_taken']) ? json_encode($data['actions_taken']) : null;

        return SrShutdown::create([
            'sr_id' => $data['sr_id'],
            'start_date' => $data['start_date'],
            'reason' => $data['reason'],
            'impact' => $data['impact'],
            'actions_taken' => $data['actions_taken'] ?? null,
            'estimated_restart_date' => $data['estimated_restart_date'] ?? null
        ]);
    }

    public function closeShutdown(SrShutdown $shutdown, $endDate): SrShutdown
    {
        if ($shutdown->end_date) {
            throw new Exception("Cet arrêt est déjà clôturé.");
        }
        
        $shutdown->update(['end_date' => $endDate]);
        return $shutdown;
    }
}
