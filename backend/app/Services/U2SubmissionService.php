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

        if (!$uniteId) {
            Log::error("Could not resolve unite_id for record ID {$record->id} of type {$sourceClass}");
            return;
        }

        // Prepare context for duplicate check
        $context = [
            'source_level' => $sourceLevel,
            'source_table' => $record->getTable(),
            'source_id' => $record->id,
        ];

        // Add period fields if available
        foreach (['month', 'year', 'week_number'] as $field) {
            if (isset($record->{$field})) {
                $context[$field] = $record->{$field};
            }
        }

        // Duplication Protection: Check if already consolidated
        if ($targetClass::where($context)->exists()) {
            return;
        }

        // Prepare data for L2
        $data = $record->toArray();

        // Special handling for Points Noirs: Resolve commune name
        if ($sourceClass === \App\Models\PointNoir::class) {
            $data['commune'] = $record->commune?->name ?? 'N/A';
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

            unset(
                $data['transferred_srs'],
                $data['declassed_srs'],
                $data['relocated_srs'],
                $data['centre_sr_id'],
                $data['submitted_at'],
                $data['signature']
            );
        }

        unset($data['id'], $data['created_at'], $data['updated_at']);

        // Merge Metadata
        $finalData = array_merge($data, $context, [
            'unite_id' => $uniteId,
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
            return $centreId ? Centre::find($centreId)?->unite_id : null;
        }

        if ($sourceLevel === 'centre_sr') {
            $centreSrId = $record->centre_sr_id ?? ($record->sr->centre_sr_id ?? null);
            return $centreSrId ? CentreSr::find($centreSrId)?->unite_id : null;
        }

        return null;
    }
}
