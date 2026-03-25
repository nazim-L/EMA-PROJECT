<?php

namespace App\Services;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Log;
use App\Models\Unite;
use App\Models\Centre;
use App\Models\CentreSr;

class U2SubmissionService
{
    /**
     * Mapping of Level 1 models to Level 2 models.
     */
    protected array $mapping = [
        \App\Models\CentreCommuneStatics::class => \App\Models\Unite\U2CollecteStatique::class,
        \App\Models\DailyInterventions::class => \App\Models\Unite\U2CollecteDaily::class,
        \App\Models\DailyTravaux::class => \App\Models\Unite\U2CollecteTravaux::class,
        \App\Models\WeeklyPreventive::class => \App\Models\Unite\U2WeeklyPreventive::class,
        \App\Models\WeeklyCurative::class => \App\Models\Unite\U2WeeklyCurative::class,
        \App\Models\PointNoir::class => \App\Models\Unite\U2PointNoir::class,
        \App\Models\Sr::class => \App\Models\Unite\U2SrStatique::class,
        \App\Models\SrExploitation::class => \App\Models\Unite\U2SrExploitation::class,
        \App\Models\SrShutdown::class => \App\Models\Unite\U2SrArret::class,
        \App\Models\SrHighlight::class => \App\Models\Unite\U2SrHighlight::class,
        \App\Models\SrCost::class => \App\Models\Unite\U2CoutsFraisSr::class,
        \App\Models\CentreCommuneDaily::class => \App\Models\Unite\U2CollecteDaily::class,
        \App\Models\CentreWeekly::class => \App\Models\Unite\U2WeeklyPreventive::class,
        \App\Models\DailyFrais::class => \App\Models\Unite\U2CoutsFraisCentre::class,
    ];

    /**
     * Consolidate a Level 1 record into Level 2.
     *
     * @param Model $record The Level 1 record instance
     * @param string $sourceLevel 'centre' or 'centre_sr'
     */
    public function consolidate(Model $record, string $sourceLevel): void
    {
        $sourceClass = get_class($record);

        if (!isset($this->mapping[$sourceClass])) {
            Log::warning("Consolidation mapping not found for: {$sourceClass}");
            return;
        }

        $targetClass = $this->mapping[$sourceClass];
        $uniteId = $this->resolveUniteId($record, $sourceLevel);
        $centreId = $this->resolveCentreId($record, $sourceLevel);
        $communeId = $this->resolveCommuneId($record, $sourceLevel);

        if (!$uniteId) {
            Log::error("Could not resolve unite_id for record ID {$record->id} of type {$sourceClass}");
            return;
        }

        // Prepare base context for duplicate check / Aggregation
        $lookupContext = [
            'unite_id' => $uniteId,
            'source_level' => $sourceLevel,
            'source_table' => $record->getTable(),
        ];

        // For DailyFrais, we aggregate by Centre and Date instead of tracking a single source_id
        $isAggregationModel = ($sourceClass === \App\Models\DailyFrais::class);

        if (!$isAggregationModel) {
            $lookupContext['source_id'] = $record->id;
        } else {
            // Aggregation models REQUIRE centre_id for lookup as multiple centers exist per Unite
            $lookupContext['centre_id'] = $centreId;
        }

        // For DailyFrais, we aggregate by Centre and Date instead of tracking a single source_id
        $isAggregationModel = ($sourceClass === \App\Models\DailyFrais::class);

        if ($isAggregationModel) {
            // Aggregation models REQUIRE centre_id for lookup as multiple centers exist per Unite
            $lookupContext['centre_id'] = $centreId;
        }

        // Add period fields if they exist in both source and target
        $targetTable = (new $targetClass)->getTable();
        $targetColumns = \Illuminate\Support\Facades\Schema::getColumnListing($targetTable);

        foreach (['month', 'year', 'week_number'] as $field) {
            if (isset($record->{$field}) && in_array($field, $targetColumns)) {
                $lookupContext[$field] = $record->{$field};
            }
        }

        // Add daily reference if available (for daily models) and target has it
        if (in_array('date_reference', $targetColumns)) {
            if (isset($record->daily_id)) {
                $lookupContext['date_reference'] = $record->daily->date ?? null;
            } elseif (isset($record->date)) {
                 $lookupContext['date_reference'] = $record->date;
            }
        }

        // Derive month/year from date_reference if missing but target needs them
        if (isset($lookupContext['date_reference']) && in_array('month', $targetColumns) && in_array('year', $targetColumns)) {
            if (!isset($lookupContext['month']) || !isset($lookupContext['year'])) {
                $dateFull = \Carbon\Carbon::parse($lookupContext['date_reference']);
                $lookupContext['month'] = $lookupContext['month'] ?? $dateFull->month;
                $lookupContext['year'] = $lookupContext['year'] ?? $dateFull->year;
            }
        }

        $existing = $targetClass::where($lookupContext)->first();

        // If it's an aggregation model, we calculate sums across all records for this centre/date
        if ($isAggregationModel) {
            $sumFields = [
                'frais_personnel_cadre', 'frais_personnel_maitrise', 'frais_personnel_execution',
                'achats_materiels_materiaux', 'achats_pdr', 'achats_outillages', 'prestations_exterieures',
                'carburants_lubrifiants', 'epi', 'location_sous_traitance', 'quincaillerie'
            ];

            // Get all Level 1 records for this Center and Date
            // We need to join with daily table or use daily_id if it's DailyFrais
            $dateRef = $lookupContext['date_reference'];
            $allL1Records = \App\Models\DailyFrais::whereHas('daily', function($q) use ($centreId, $dateRef) {
                $q->where('centre_id', $centreId)->where('date', $dateRef);
            })->get();

            $sumData = [];
            foreach ($sumFields as $field) {
                $sumData[$field] = $allL1Records->sum($field);
            }

            if ($existing) {
                // Update existing with aggregated sums
                if (in_array($existing->status, ['draft', 'submitted', 'rejected'])) {
                    $sumData['status'] = 'submitted';
                    $existing->update($sumData);
                }
                return;
            } else {
                // Create new with aggregated sums
                $finalData = array_merge($lookupContext, $sumData, [
                    'centre_id' => $centreId,
                    'status' => 'submitted',
                    'commune_id' => $communeId, // Use the commune of the current trigger
                ]);
                $targetClass::create($finalData);
                return;
            }
        }

        if ($existing) {
            // Check if record is updatable (not validated or signed)
            if (in_array($existing->status, ['draft', 'submitted', 'rejected'])) {
                // Prepare data fields for update
                $updateData = $record->toArray();
                unset($updateData['id'], $updateData['created_at'], $updateData['updated_at'],
                      $updateData['status'], $updateData['validated_by'], $updateData['validated_at'],
                      $updateData['rejection_reason'], $updateData['signature_token']);

                // Add metadata resolution for updates
                if ($sourceLevel === 'centre') {
                    $updateData['centre_id'] = $centreId;
                } else {
                    $updateData['centre_sr_id'] = $centreId;
                }
                $updateData['commune_id'] = $communeId;
                $updateData['unite_id'] = $uniteId;
                $updateData['status'] = 'submitted'; // Reset to submitted upon update

                // Handle SR specific pump mappings for updates if needed
                if ($sourceClass === \App\Models\Sr::class) {
                    $pumps = $record->pumps()->take(4)->get();
                    foreach ($pumps as $index => $pump) {
                        $pNum = $index + 1;
                        $updateData["p{$pNum}_hmt"] = $pump->hmt_m;
                        $updateData["p{$pNum}_debit"] = $pump->flow_rate_m3h;
                        $updateData["p{$pNum}_puissance"] = $pump->power_kw;
                    }
                }
                
                // For daily frais, handle date_reference specifically if not in context
                if ($sourceClass === \App\Models\DailyFrais::class) {
                    $updateData['date_reference'] = $record->daily->date ?? $record->date;
                }

                // Use direct DB update or model update
                $existing->update($updateData);
                return;
            }
            return;
        }

        // Prepare data for L2
        $data = $record->toArray();

        if ($sourceClass === \App\Models\DailyInterventions::class || 
            $sourceClass === \App\Models\DailyTravaux::class ||
            $sourceClass === \App\Models\DailyFrais::class) {
            $data['date_reference'] = $record->daily->date ?? ($record->date ?? null);
            
            if ($sourceClass === \App\Models\DailyInterventions::class) {
                // Mapping ensured by toArray() as field names match exactly between L1 and L2 migrations
                // volume_collecte_m3, lineaire_reseau_cure_ml, dechets_evacues_m3
            }

            if ($sourceClass === \App\Models\DailyTravaux::class && isset($record->montant)) {
                $data['montant_ht'] = $record->montant;
            }
        }

        if ($sourceClass === \App\Models\CentreCommuneDaily::class) {
            $data['date_reference'] = $record->date;
            // If consolidating from header, we need content from child
            if ($record->interventions) {
                $data = array_merge($data, $record->interventions->toArray());
            }
        }

        // --- Special handling for Weekly (Preventive/Curative) ---
        if ($sourceClass === \App\Models\WeeklyPreventive::class || $sourceClass === \App\Models\WeeklyCurative::class) {
            $weekStart = \Carbon\Carbon::parse($record->weekly->week_start);
            $data['week_start'] = $weekStart->format('Y-m-d');
            $data['week_number'] = $weekStart->weekOfYear;
            $data['month'] = $weekStart->month;
            $data['year'] = $weekStart->year;
        }

        if ($sourceClass === \App\Models\CentreWeekly::class) {
            $data['week_start'] = $record->week_start;
            if ($record->preventive) {
                $data = array_merge($data, $record->preventive->toArray());
            }
        }

        // --- Special handling for Points Noirs ---
        if ($sourceClass === \App\Models\PointNoir::class) {
            $data['commune'] = $record->commune?->name ?? 'N/A';
            // Normalize date_debut from ISO 8601 to MySQL Y-m-d format
            if (!empty($data['date_debut'])) {
                $data['date_debut'] = \Carbon\Carbon::parse($data['date_debut'])->format('Y-m-d');
            }
        }

        // Special handling for SR: Map pumps to p1-p4 fields
        if ($sourceClass === \App\Models\Sr::class) {
            $data['nom_sr'] = $record->name;
            $data['localisation'] = $record->location;
            $data['annee_service'] = $record->annee_service ?? null; // Adjust if field name differs
            $data['annee_transfert_ona'] = $record->annee_transfert_ona ?? null;
            
            $pumps = $record->pumps()->take(4)->get();
            foreach ($pumps as $index => $pump) {
                $pNum = $index + 1;
                $data["p{$pNum}_hmt"] = $pump->hmt_m;
                $data["p{$pNum}_debit"] = $pump->flow_rate_m3h;
                $data["p{$pNum}_puissance"] = $pump->power_kw;
            }
        }

        // Special handling for SR Exploitation: Resolve u2_sr_statique_id
        if ($sourceClass === \App\Models\SrExploitation::class) {
            $statique = \App\Models\Unite\U2SrStatique::where([
                'source_id' => $record->sr_id,
                'source_level' => 'centre_sr'
            ])->first();
            
            if (!$statique) {
                Log::warning("Could not find matching U2SrStatique for SrExploitation L1 ID {$record->id}. Make sure static data is consolidated first.");
                return;
            }
            
            $data['u2_sr_statique_id'] = $statique->id;
            $data['date'] = $record->submission_date ? \Carbon\Carbon::parse($record->submission_date)->toDateString() : now()->toDateString();
            unset($data['sr_id']);
        }

        // Special handling for SR Shutdowns (SrShutdown)
        if ($sourceClass === \App\Models\SrShutdown::class) {
            $statique = \App\Models\Unite\U2SrStatique::where([
                'source_id' => $record->sr_id,
                'source_level' => 'centre_sr'
            ])->first();
            
            if (!$statique) {
                Log::warning("Could not find matching U2SrStatique for SrShutdown L1 ID {$record->id}. Make sure static data is consolidated first.");
                return;
            }
            
            $data['u2_sr_statique_id'] = $statique->id;
            $data['nom_sr'] = $statique->nom_sr;
            $data['localisation'] = $statique->localisation;
            $data['date_arret'] = $record->start_date;
            $data['motifs'] = $record->reason;
            $data['actions_entreprises'] = $record->actions_taken;
            $data['date_previsionnelle_remise'] = $record->estimated_restart_date;
            
            unset($data['sr_id'], $data['start_date'], $data['reason'], $data['actions_taken'], $data['estimated_restart_date']);
        }

        // Special handling for SR Highlights (Faits Marquants)
        if ($sourceClass === \App\Models\SrHighlight::class) {
            // Remap L1 field names to L2 field names
            $data['sr_transferees']  = $record->transferred_srs;
            $data['sr_declassees']   = $record->declassed_srs;
            $data['sr_delocalisees'] = $record->relocated_srs;
            $data['date']            = $record->submitted_at ? \Carbon\Carbon::parse($record->submitted_at)->toDateString() : now()->toDateString();

            unset(
                $data['transferred_srs'],
                $data['declassed_srs'],
                $data['relocated_srs'],
                $data['centre_sr_id'],
                $data['submitted_at'],
                $data['signature']
            );
        }

        // --- Special handling for SR Costs ---
        if ($sourceClass === \App\Models\SrCost::class) {
            $data['sr_name'] = $record->sr->name ?? 'N/A';
            $data['frais_energie'] = $record->cost_energy_da;
            $data['achats_pdr'] = $record->cost_spare_parts_da;
            $data['achats_petit_equipement'] = $record->cost_small_equipment_da;
            $data['achats_materiels_outillages'] = $record->cost_tools_equipment_da;
            $data['prestations_exterieures'] = $record->cost_external_repairs_da;
            $data['carburants_lubrifiants'] = $record->cost_fuel_lubricants_da;
            $data['epi'] = $record->cost_epi_da;
            $data['quincaillerie'] = $record->cost_hardware_tools_da;
            $data['total_general_da'] = $record->total_cost;

            unset(
                $data['sr_id'], $data['submission_date'],
                $data['cost_energy_da'], $data['cost_maintenance_da'], $data['cost_other_da'],
                $data['cost_spare_parts_da'], $data['cost_small_equipment_da'], $data['cost_tools_equipment_da'],
                $data['cost_external_repairs_da'], $data['cost_fuel_lubricants_da'], $data['cost_epi_da'],
                $data['cost_hardware_tools_da']
            );
        }

        unset($data['id'], $data['created_at'], $data['updated_at']);

        // Final tracking metadata that should always be present
        $tracking = [];
        if ($sourceLevel === 'centre') {
            $tracking['centre_id'] = $centreId;
        } elseif ($sourceLevel === 'centre_sr') {
            $tracking['centre_sr_id'] = $centreId;
        }

        // Merge Metadata
        $finalData = array_merge($data, $lookupContext, $tracking, [
            'commune_id' => $communeId,
            'status' => 'submitted',
            'validated_by' => null,
            'validated_at' => null,
            'signature_token' => null,
            'rejection_reason' => null,
        ]);

        $targetClass::create($finalData);
    }

    /**
     * Resolve the Unite ID based on the source record.
     */
    protected function resolveUniteId(Model $record, string $sourceLevel): ?int
    {
        if ($sourceLevel === 'centre') {
            // Check for direct centre_id or traverse via relation
            $centreId = $record->centre_id ?? ($record->daily->centre_id ?? ($record->weekly->centre_id ?? null));
            
            if (!$centreId && method_exists($record, 'daily') && $record->daily) {
                $centreId = $record->daily->centre_id;
            }
            if (!$centreId && method_exists($record, 'weekly') && $record->weekly) {
                $centreId = $record->weekly->centre_id;
            }

            return $centreId ? Centre::find($centreId)?->unite_id : null;
        }

        if ($sourceLevel === 'centre_sr') {
            $centreSrId = $record->centre_sr_id ?? ($record->sr->centre_sr_id ?? null);
            return $centreSrId ? CentreSr::find($centreSrId)?->unite_id : null;
        }

        return null;
    }

    /**
     * Resolve the Centre ID based on the source record.
     */
    protected function resolveCentreId(Model $record, string $sourceLevel): ?int
    {
        if ($sourceLevel === 'centre') {
            return $record->centre_id ?? ($record->daily->centre_id ?? ($record->weekly->centre_id ?? null));
        }
        if ($sourceLevel === 'centre_sr') {
            return $record->centre_sr_id ?? ($record->sr->centre_sr_id ?? null);
        }
        return null;
    }

    /**
     * Resolve the Commune ID based on the source record.
     */
    protected function resolveCommuneId(Model $record, string $sourceLevel): ?int
    {
        if ($record->commune_id) {
            return $record->commune_id;
        }

        if (method_exists($record, 'daily') && $record->daily && $record->daily->commune_id) {
            return $record->daily->commune_id;
        }

        if (method_exists($record, 'weekly') && $record->weekly && $record->weekly->commune_id) {
            return $record->weekly->commune_id;
        }

        return null;
    }
}
