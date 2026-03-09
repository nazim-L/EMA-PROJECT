<?php

namespace App\Services\CentreSr;

use App\Models\SrExploitation;
use App\Models\SrCost;
use App\Models\SrHighlight;
use App\Models\Sr;
use App\Services\U2SubmissionService;
use Illuminate\Support\Facades\Log;
use Exception;

class SrReportingService
{
    public function __construct(protected U2SubmissionService $u2Service) {}

    private function isMonthClosed($month, $year)
    {
        $date = \Carbon\Carbon::createFromDate($year, $month, 1);
        if ($date->lt(now()->subMonths(2))) {
            // Uncomment to enforce: throw new Exception("Ce mois est clôturé.");
        }
    }

    public function submitExploitation(array $data): SrExploitation
    {
        $this->isMonthClosed($data['month'], $data['year']);

        // Remove existing L2 record for the same day to allow re-consolidation
        $existing = SrExploitation::where('sr_id', $data['sr_id'])
            ->where('submission_date', $data['submission_date'])
            ->first();

        if ($existing) {
            \App\Models\Unite\U2SrExploitation::where('source_id', $existing->id)
                ->where('source_level', 'centre_sr')
                ->delete();
        }

        if (empty($data['submission_date'])) {
            $data['submission_date'] = now()->toDateString();
        }

        $exploitation = SrExploitation::updateOrCreate(
            [
                'sr_id' => $data['sr_id'],
                'submission_date' => $data['submission_date'],
            ],
            [
                'month' => $data['month'],
                'year'  => $data['year'],
                'volume_releve_m3'   => $data['volume_releve_m3'],
                'dechets_extraits_m3' => $data['dechets_extraits_m3'],
                'energie_kwh'        => $data['energie_kwh'],
            ]
        );

        // 🔗 Consolidate to Unité level (L2)
        try {
            $this->u2Service->consolidate($exploitation, 'centre_sr');
        } catch (\Throwable $e) {
            Log::warning("U2 consolidation failed for SrExploitation #{$exploitation->id}: " . $e->getMessage());
        }

        return $exploitation;
    }

    public function submitCosts(array $data): SrCost
    {
        $this->isMonthClosed($data['month'], $data['year']);

        $maintenanceTotal = ($data['cost_spare_parts_da'] ?? 0) +
                           ($data['cost_small_equipment_da'] ?? 0) +
                           ($data['cost_tools_equipment_da'] ?? 0) +
                           ($data['cost_external_repairs_da'] ?? 0);

        $otherTotal = ($data['cost_fuel_lubricants_da'] ?? 0) +
                      ($data['cost_epi_da'] ?? 0) +
                      ($data['cost_hardware_tools_da'] ?? 0);

        if (empty($data['submission_date'])) {
            $data['submission_date'] = now()->toDateString();
        }

        $cost = SrCost::updateOrCreate(
            [
                'sr_id' => $data['sr_id'],
                'submission_date' => $data['submission_date'],
            ],
            [
                'month' => $data['month'],
                'year'  => $data['year'],
                'cost_energy_da'      => $data['cost_energy_da'] ?? 0,
                'cost_maintenance_da' => $data['cost_maintenance_da'] ?? $maintenanceTotal,
                'cost_other_da'       => $data['cost_other_da'] ?? $otherTotal,
                // ... (rest of fields stay same)
                'cost_spare_parts_da'     => $data['cost_spare_parts_da'] ?? 0,
                'cost_small_equipment_da' => $data['cost_small_equipment_da'] ?? 0,
                'cost_tools_equipment_da' => $data['cost_tools_equipment_da'] ?? 0,
                'cost_external_repairs_da' => $data['cost_external_repairs_da'] ?? 0,
                'cost_fuel_lubricants_da' => $data['cost_fuel_lubricants_da'] ?? 0,
                'cost_epi_da'             => $data['cost_epi_da'] ?? 0,
                'cost_hardware_tools_da'  => $data['cost_hardware_tools_da'] ?? 0,
            ]
        );

        // 🔗 Consolidate to Unité level (L2)
        try {
            $this->u2Service->consolidate($cost, 'centre_sr');
        } catch (\Throwable $e) {
            Log::warning("U2 consolidation failed for SrCost #{$cost->id}: " . $e->getMessage());
        }

        return $cost;
    }
}
