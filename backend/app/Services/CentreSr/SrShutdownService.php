<?php

namespace App\Services\CentreSr;

use App\Models\SrShutdown;
use App\Models\Sr;
use App\Services\U2SubmissionService;
use Exception;

class SrShutdownService
{
    public function __construct(protected U2SubmissionService $u2Service) {}

    public function declareShutdown(array $data): SrShutdown
    {
        // Business Rule: Check if already shutdown
        $active = SrShutdown::where('sr_id', $data['sr_id'])
            ->whereNull('end_date')
            ->exists();
            
        if ($active) {
            throw new Exception("Cette station est déjà à l'arrêt.");
        }

        $shutdown = SrShutdown::create([
            'sr_id'                   => $data['sr_id'],
            'start_date'              => $data['start_date'],
            'reason'                  => $data['reason'],
            'impact'                  => $data['impact'],
            'actions_taken'           => $data['actions_taken'] ?? null,
            'estimated_restart_date'  => $data['estimated_restart_date'] ?? null,
        ]);

        // 🔗 Consolidate to Unité level (L2)
        try {
            $this->u2Service->consolidate($shutdown, 'centre_sr');
        } catch (\Throwable $e) {
            \Illuminate\Support\Facades\Log::warning("U2 consolidation failed for SrShutdown #{$shutdown->id}: " . $e->getMessage());
        }

        return $shutdown;
    }

    public function closeShutdown(SrShutdown $shutdown, $endDate): SrShutdown
    {
        if ($shutdown->end_date) {
            throw new Exception("Cet arrêt est déjà clôturé.");
        }
        
        $shutdown->update(['end_date' => $endDate]);

        // 🔗 Update the L2 consolidated record with the resolved end date
        // Find the existing U2SrArret entry and update it
        try {
            $u2Record = \App\Models\Unite\U2SrArret::where('source_id', $shutdown->id)
                ->where('source_level', 'centre_sr')
                ->first();

            if ($u2Record) {
                $u2Record->update(['date_previsionnelle_remise' => $endDate]);
            }
        } catch (\Throwable $e) {
            \Illuminate\Support\Facades\Log::warning("U2 update failed for SrShutdown close #{$shutdown->id}: " . $e->getMessage());
        }

        return $shutdown;
    }
}
