<?php

namespace App\Http\Controllers\Api\V1\Unite;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use App\Http\Traits\ApiResponse;
use App\Models\Unite\U2CoutsFraisStep;
use App\Models\Unite\U2CoutsFraisSr;
use App\Models\Unite\U2CoutsFraisCentre;
use App\Models\Unite\U2CoutsEffectifs;
use App\Models\Unite\U2RatioExploitation;
use App\Models\Unite\U2MoyenMateriel;
use App\Models\Unite\U2CollecteStatique;
use App\Models\Unite\U2PointNoir;
use App\Models\Unite\U2SrStatique;
use App\Models\Unite\U2EnergieStep;
use App\Models\Unite\U2EnergieSr;
use App\Models\Unite\U2SrExploitation;
use App\Models\Unite\U2SrHighlight;
use App\Models\Unite\U2SrDiagnostic;
use App\Models\Unite\U2SrArret;
use App\Models\Unite\U2MaintenanceBilan;
use App\Models\Unite\U2CollecteDaily;
use App\Models\Unite\U2CollecteTravaux;
use App\Models\Unite\U2WeeklyCurative;
use App\Models\Unite\U2WeeklyPreventive;

class DashboardController extends Controller
{
    use ApiResponse;

    /**
     * Retrieve aggregated statistics for the unit dashboard
     * @param Request $request Optional month and year filters
     * @return \Illuminate\Http\JsonResponse Consolidated stats including costs, operations, and workflow
     */
    public function stats(Request $request)
    {
        $unite = $request->user()->unite;
        if (!$unite) {
            return $this->error('Unité non trouvée.', [], 404);
        }

        $month = (int)$request->query('month', date('n'));
        $year = (int)$request->query('year', date('Y'));

        // 1. Financial Stats (Operating Costs)
        $costs = $this->aggregateCosts($unite->id, $month, $year);

        // 2. Operational Stats (Collections & SR)
        $operations = $this->aggregateOperations($unite->id, $month, $year);

        // 3. Efficiency Ratios
        $ratios = $this->getRatios($unite->id, $month, $year, $costs);

        // 4. Resource Stats (Staff & Equipment)
        $resources = $this->aggregateResources($unite->id, $month, $year);

        // 5. Validation Workflow Tracking
        $workflow = $this->getWorkflowStatus($unite->id, $month, $year);

        return $this->success([
            'period' => ['month' => $month, 'year' => $year],
            'summary' => [
                'total_operating_cost' => $costs['total'],
                'collection_volume' => $ratios['volumes']['total'],
                'staff_total' => $resources['staff']['total'],
                'equipment_availability' => $resources['equipment']['availability_rate']
            ],
            'costs' => $costs,
            'operations' => $operations,
            'ratios' => $ratios['ratios'],
            'resources' => $resources,
            'workflow' => $workflow
        ]);
    }

    /**
     * Aggregate operating costs from STEP, SR, and Centres for a specific period
     * @param int $uniteId
     * @param int $month
     * @param int $year
     * @return array Categorized costs and source breakdown
     */
    private function aggregateCosts($uniteId, $month, $year)
    {
        $step = U2CoutsFraisStep::where('unite_id', $uniteId)->where('month', $month)->where('year', $year)->get();
        $sr = U2CoutsFraisSr::where('unite_id', $uniteId)->where('month', $month)->where('year', $year)->get();
        $centres = U2CoutsFraisCentre::where('unite_id', $uniteId)->where('month', $month)->where('year', $year)->get();

        $cat = [
            'personnel' => 0,
            'energy' => 0,
            'maintenance' => 0,
            'chemicals' => 0,
            'other' => 0
        ];

        // STEP Aggregation
        foreach ($step as $s) {
            $cat['personnel'] += ($s->cadre_da + $s->maitrise_da + $s->execution_da);
            $cat['energy'] += $s->energie_facture_da;
            $cat['maintenance'] += ($s->pieces_rechanges_da + $s->petit_equipement_da + $s->materiel_outillage_da + $s->prestations_exterieures_da);
            $cat['chemicals'] += ($s->produits_chimiques_da + $s->reactifs_labo_da);
            $cat['other'] += ($s->carburants_lubrifiants_da + $s->epi_da + $s->quincaillerie_da);
        }

        // SR Aggregation
        foreach ($sr as $s) {
            $cat['personnel'] += ($s->frais_personnel_cadre + $s->frais_personnel_maitrise + $s->frais_personnel_execution);
            $cat['energy'] += (float)$s->frais_energie;
            $cat['maintenance'] += ($s->achats_pdr + $s->achats_petit_equipement + $s->achats_materiels_outillages + $s->prestations_exterieures);
            $cat['other'] += ($s->carburants_lubrifiants + $s->epi + $s->quincaillerie);
        }

        // Centres Aggregation
        foreach ($centres as $c) {
            $cat['personnel'] += ($c->frais_personnel_cadre + $c->frais_personnel_maitrise + $c->frais_personnel_execution);
            $cat['maintenance'] += ($c->achats_materiels_materiaux + $c->achats_pdr + $c->achats_outillages + $c->prestations_exterieures);
            $cat['other'] += ($c->carburants_lubrifiants + $c->epi + $c->location_sous_traitance + $c->quincaillerie);
        }

        $totalStep = $step->sum('total_da');
        $totalSr = $sr->sum('total_general_da');
        $totalCentres = $centres->sum('total_general_da');

        return [
            'total' => $totalStep + $totalSr + $totalCentres,
            'by_source' => [
                'step' => $totalStep,
                'sr' => $totalSr,
                'centres' => $totalCentres
            ],
            'by_category' => $cat
        ];
    }

    /**
     * Aggregate operational metrics such as black spots and station counts
     * @param int $uniteId
     * @param int $month
     * @param int $year
     * @return array Points noirs statistics and SR totals
     */
    private function aggregateOperations($uniteId, $month, $year)
    {
        // Points Noirs
        $pnCount = U2PointNoir::where('unite_id', $uniteId)
            ->whereMonth('date_debut', $month)
            ->whereYear('date_debut', $year)
            ->count();
        $pnEliminated = 0; // status_actuel column not found in u2_points_noirs

        // SR Status (Placeholder if dynamic status tracking exists, otherwise aggregate from sr_exploit)
        $srTotal = U2SrStatique::where('unite_id', $uniteId)->count();

        return [
            'points_noirs' => [
                'total' => $pnCount,
                'eliminated' => $pnEliminated,
                'elimination_rate' => $pnCount > 0 ? round(($pnEliminated / $pnCount) * 100, 1) : 0
            ],
            'sr_count' => $srTotal
        ];
    }

    /**
     * Calculate exploitation ratios based on volumes and costs
     * @param int $uniteId
     * @param int $month
     * @param int $year
     * @param array $costs Previously aggregated costs
     * @return array Volume breakdown and R1/R2/R3 ratios
     */
    private function getRatios($uniteId, $month, $year, $costs)
    {
        $data = U2RatioExploitation::where('unite_id', $uniteId)->where('month', $month)->where('year', $year)->first();

        $vols = [
            'epure' => $data ? (float)$data->volume_epure_m3 : 0,
            'releve' => $data ? (float)$data->volume_releve_m3 : 0,
            'collecte' => $data ? (float)$data->volume_collecte_m3 : 0,
            'total' => $data ? ($data->volume_epure_m3 + $data->volume_releve_m3 + $data->volume_collecte_m3) : 0
        ];

        return [
            'volumes' => $vols,
            'ratios' => [
                'r1' => $vols['epure'] > 0 ? round($costs['by_source']['step'] / $vols['epure'], 2) : 0,
                'r2' => $vols['releve'] > 0 ? round($costs['by_source']['sr'] / $vols['releve'], 2) : 0,
                'r3' => $vols['collecte'] > 0 ? round($costs['by_source']['centres'] / $vols['collecte'], 2) : 0,
            ]
        ];
    }

    /**
     * Aggregate human and material resources statistics
     * @param int $uniteId
     * @param int $month
     * @param int $year
     * @return array Staff breakdown and equipment availability rates
     */
    private function aggregateResources($uniteId, $month, $year)
    {
        // Staff
        $effectif = U2CoutsEffectifs::where('unite_id', $uniteId)->where('month', $month)->where('year', $year)->first();
        $staff = [
            'permanent' => $effectif ? ($effectif->nb_cadre + $effectif->nb_maitrise + $effectif->nb_execution) : 0,
            'daip' => $effectif ? $effectif->nb_daip : 0,
            'cta' => $effectif ? $effectif->nb_cta : 0,
            'total' => $effectif ? $effectif->total_effectif : 0
        ];

        // Equipment
        $moyens = U2MoyenMateriel::where('unite_id', $uniteId)->where('month', $month)->where('year', $year)->get();
        $totalEquip = 0;
        $panneEquip = 0;
        foreach ($moyens as $m) {
            $totalEquip += ($m->centre_total + $m->step_total + $m->sr_total);
            $panneEquip += ($m->centre_panne + $m->step_panne + $m->sr_panne);
        }

        return [
            'staff' => $staff,
            'equipment' => [
                'total' => $totalEquip,
                'panne' => $panneEquip,
                'availability_rate' => $totalEquip > 0 ? round((($totalEquip - $panneEquip) / $totalEquip) * 100, 1) : 0
            ]
        ];
    }

    /**
     * Track the validation and signature workflow status across modules
     * @param int $uniteId
     * @param int $month
     * @param int $year
     * @return array Module-wise completion rates and global status
     */
    private function getWorkflowStatus($uniteId, $month, $year)
    {
        $models = [
            'Collecte' => U2CollecteStatique::class,
            'Points Noirs' => U2PointNoir::class,
            'Stations' => U2SrStatique::class,
            'Coûts Centres' => U2CoutsFraisCentre::class,
            'Coûts STEP' => U2CoutsFraisStep::class,
            'Coûts SR' => U2CoutsFraisSr::class,
        ];

        $stats = [];
        $totalRecords = 0;
        $signedRecords = 0;

        foreach ($models as $label => $class) {
            $q = $class::where('unite_id', $uniteId);
            
            // For static models, we might not have month/year, but for costs we do
            if (in_array($label, ['Coûts Centres', 'Coûts STEP', 'Coûts SR'])) {
                $q->where('month', $month)->where('year', $year);
            } elseif ($label === 'Points Noirs') {
                $q->whereMonth('date_debut', $month)->whereYear('date_debut', $year);
            }

            $count = $q->count();
            $signed = (clone $q)->where('status', 'signed')->count();
            $pending = (clone $q)->whereIn('status', ['submitted', 'validated'])->count();

            $stats[] = [
                'module' => $label,
                'total' => $count,
                'signed' => $signed,
                'pending' => $pending,
                'percentage' => $count > 0 ? round(($signed / $count) * 100) : 0
            ];

            $totalRecords += $count;
            $signedRecords += $signed;
        }

        return [
            'modules' => $stats,
            'global_completion' => $totalRecords > 0 ? round(($signedRecords / $totalRecords) * 100) : 0
        ];
    }

    /**
     * Generate historical trends for the last 6 months
     * @param Request $request
     * @return \Illuminate\Http\JsonResponse Time-series data for costs and volumes
     */
    public function trends(Request $request)
    {
        $unite = $request->user()->unite;
        if (!$unite) {
            return $this->error('Unité non trouvée.', [], 404);
        }

        $currentMonth = (int)$request->query('month', date('n'));
        $currentYear  = (int)$request->query('year',  date('Y'));

        $monthNames = ['Jan','Fév','Mar','Avr','Mai','Jui','Jul','Aoû','Sep','Oct','Nov','Déc'];

        $result = [];
        for ($i = 5; $i >= 0; $i--) {
            $m = $currentMonth - $i;
            $y = $currentYear;
            if ($m <= 0) { $m += 12; $y--; }

            $stepTotal = U2CoutsFraisStep::where('unite_id', $unite->id)->where('month',$m)->where('year',$y)->sum('total_da');
            $srTotal   = U2CoutsFraisSr::where('unite_id', $unite->id)->where('month',$m)->where('year',$y)->sum('total_general_da');
            $centresTotal = U2CoutsFraisCentre::where('unite_id', $unite->id)->where('month',$m)->where('year',$y)->sum('total_general_da');

            $ratioRow  = U2RatioExploitation::where('unite_id', $unite->id)->where('month',$m)->where('year',$y)->first();

            $result[] = [
                'month'   => $monthNames[$m - 1],
                'step'    => (float)$stepTotal,
                'sr'      => (float)$srTotal,
                'centres' => (float)$centresTotal,
                'total'   => (float)($stepTotal + $srTotal + $centresTotal),
                'volume_epure'   => $ratioRow ? (float)$ratioRow->volume_epure_m3   : 0,
                'volume_releve'  => $ratioRow ? (float)$ratioRow->volume_releve_m3  : 0,
                'volume_collecte'=> $ratioRow ? (float)$ratioRow->volume_collecte_m3: 0,
            ];
        }

        return $this->success(['trends' => $result]);
    }

    /**
     * Retrieve comprehensive monthly/yearly report data (Bilan)
     * @param Request $request
     * @return \Illuminate\Http\JsonResponse All detailed records for the period
     */
    public function bilan(Request $request)
    {
        $unite = $request->user()->unite;
        if (!$unite) {
            return $this->error('Unité non trouvée.', [], 404);
        }

        $month = (int)$request->query('month', date('n'));
        $year = (int)$request->query('year', date('Y'));

        $data = [
            'collecte' => [
                'statique' => U2CollecteStatique::with(['centre:id,name', 'commune:id,name'])->where('unite_id', $unite->id)->get(),
                'quotidien' => $this->aggregateByGroupKey(U2CollecteDaily::with(['centre:id,name', 'commune:id,name'])->where('unite_id', $unite->id)->whereMonth('date_reference', $month)->whereYear('date_reference', $year)->get(), 'commune_id'),
                'travaux' => $this->aggregateByGroupKey(U2CollecteTravaux::with(['centre:id,name', 'commune:id,name'])->where('unite_id', $unite->id)->whereMonth('date_reference', $month)->whereYear('date_reference', $year)->get(), 'commune_id'),
                'preventive_hebdo' => U2WeeklyPreventive::with(['centre:id,name', 'commune:id,name'])->where('unite_id', $unite->id)->where('year', $year)->get(),
                'curative_hebdo' => U2WeeklyCurative::with(['centre:id,name', 'commune:id,name'])->where('unite_id', $unite->id)->where('year', $year)->get(),
            ],
            'points_noirs' => [
                'records' => $this->aggregateByGroupKey(U2PointNoir::with(['centre:id,name', 'commune:id,name'])->where('unite_id', $unite->id)->whereMonth('date_debut', $month)->whereYear('date_debut', $year)->get(), 'commune_id'),
            ],
            'gestion_sr' => [
                'statique' => U2SrStatique::with(['centre:id,name'])->where('unite_id', $unite->id)->get(),
                'exploitation' => $this->aggregateByGroupKey(U2SrExploitation::with(['centre:id,name', 'statique:id,nom_sr'])->where('unite_id', $unite->id)->where('month', $month)->where('year', $year)->get(), 'u2_sr_statique_id'),
                'highlights' => U2SrHighlight::with(['centre:id,name', 'commune:id,name'])->where('unite_id', $unite->id)->where('month', $month)->where('year', $year)->get(),
            ],
            'diagnostic_sr' => [
                'diagnostics' => U2SrDiagnostic::with(['centre:id,name', 'commune:id,name'])->where('unite_id', $unite->id)->get(),
                'arrets' => $this->aggregateByGroupKey(U2SrArret::with(['centre:id,name', 'statique:id,nom_sr'])->where('unite_id', $unite->id)->whereMonth('date_arret', $month)->whereYear('date_arret', $year)->get(), 'u2_sr_statique_id'),
            ],
            'maintenance' => [
                'bilan_interventions' => U2MaintenanceBilan::where('unite_id', $unite->id)->where('month', $month)->where('year', $year)->get(),
                'moyens_materiels' => U2MoyenMateriel::where('unite_id', $unite->id)->where('month', $month)->where('year', $year)->get(),
            ],
            'couts' => [
                'energie_step' => U2EnergieStep::where('unite_id', $unite->id)->where('month', $month)->where('year', $year)->get(),
                'frais_step' => U2CoutsFraisStep::where('unite_id', $unite->id)->where('month', $month)->where('year', $year)->get(),
                'centres' => U2CoutsFraisCentre::with(['centre:id,name'])->where('unite_id', $unite->id)->where('month', $month)->where('year', $year)->get(),
                'sr' => U2CoutsFraisSr::where('unite_id', $unite->id)->where('month', $month)->where('year', $year)->get(),
                'effectifs' => U2CoutsEffectifs::where('unite_id', $unite->id)->where('month', $month)->where('year', $year)->get(),
                'ratios' => U2RatioExploitation::where('unite_id', $unite->id)->where('month', $month)->where('year', $year)->get(),
            ],
        ];

        return $this->success($data);
    }

    /**
     * Group a collection of records by a specific key and sum numeric fields
     * @param \Illuminate\Support\Collection $collection
     * @param string $groupKey Key to group by (default: commune_id)
     * @return \Illuminate\Support\Collection Aggregated data with summed values
     */
    protected function aggregateByGroupKey($collection, $groupKey = 'commune_id')
    {
        if ($collection->isEmpty()) return [];

        return $collection->groupBy($groupKey)->map(function ($items, $keyVal) use ($groupKey) {
            $first = $items->first();
            $result = $first->toArray();
            
            // Initialize numeric fields to 0 for summing
            foreach ($result as $key => $value) {
                if (is_numeric($value) && !in_array($key, ['id', 'unite_id', 'centre_id', 'commune_id', 'u2_sr_statique_id', 'source_id'])) {
                    $result[$key] = $items->sum($key);
                }
            }

            // Restore common relations manually to avoid being lost in Array conversion
            $result['centre'] = $first->centre ? $first->centre->toArray() : null;
            $result['commune'] = $first->commune ? $first->commune->toArray() : null;
            if (isset($first->statique)) {
                $result['statique'] = $first->statique->toArray();
            }
            
            // Monthly Metadata
            $result['is_monthly_total'] = true;
            $result['summed_records'] = $items->count();

            return $result;
        })->values();
    }
}
