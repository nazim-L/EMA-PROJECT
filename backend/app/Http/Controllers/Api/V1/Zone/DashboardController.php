<?php

namespace App\Http\Controllers\Api\V1\Zone;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use App\Models\Unite;

class DashboardController extends Controller
{
    private $validStatuses = ['validated', 'signed'];

    public function kpis(Request $request)
    {
        $month = (int) $request->query('month');
        $year = (int) $request->query('year');
        $zoneId = Auth::user()->zone_id;

        $uniteIds = Unite::where('zone_id', $zoneId)->where('is_active', true)->pluck('id')->toArray();
        if (empty($uniteIds)) {
            return response()->json([
                'totalCollecte' => 0,
                'totalPointsNoirs' => 0,
                'validationCompleteness' => 0,
                'totalUnites' => 0,
                'totalReclamations' => 0,
                'avgTreatmentRate' => 0,
                'totalEnergyKwh' => 0,
                'totalMaintenanceCout' => 0
            ]);
        }

        // 1. Collecte & Reclamations
        $collecteStats = DB::table('u2_collecte_daily')
            ->whereIn('unite_id', $uniteIds)
            ->whereMonth('date_reference', $month)
            ->whereYear('date_reference', $year)
            ->whereIn('status', $this->validStatuses)
            ->selectRaw('
                SUM(volume_collecte_m3) as total_vol,
                SUM(nb_reclamations_total) as total_reclam,
                SUM(nb_reclamations_traitees) as total_traitees
            ')
            ->first();

        // 2. Points Noirs (Cumulative count for now)
        $totalPointsNoirs = DB::table('u2_points_noirs')
            ->whereIn('unite_id', $uniteIds)
            ->whereIn('status', $this->validStatuses)
            ->count();

        // 3. SR Energy & Volume
        $srStats = DB::table('u2_sr_exploitation')
            ->whereIn('unite_id', $uniteIds)
            ->where('month', $month)
            ->where('year', $year)
            ->whereIn('status', $this->validStatuses)
            ->selectRaw('SUM(energie_kwh) as total_energy, SUM(volume_releve_m3) as total_sr_vol')
            ->first();

        // 4. Maintenance Costs
        $maintenanceCout = DB::table('u2_maintenance_bilan')
            ->whereIn('unite_id', $uniteIds)
            ->where('month', $month)
            ->where('year', $year)
            ->whereIn('status', $this->validStatuses)
            ->sum('couts_directs_da');

        // 5. Validation Completion (signed units)
        $signedCount = DB::table('u2_collecte_daily')
            ->whereIn('unite_id', $uniteIds)
            ->whereMonth('date_reference', $month)
            ->whereYear('date_reference', $year)
            ->where('status', 'signed')
            ->distinct('unite_id')
            ->count('unite_id');

        return response()->json([
            'totalCollecte' => round($collecteStats->total_vol ?? 0, 2),
            'totalReclamations' => (int)($collecteStats->total_reclam ?? 0),
            'avgTreatmentRate' => $collecteStats->total_reclam > 0 ? round(($collecteStats->total_traitees / $collecteStats->total_reclam) * 100, 1) : 0,
            'totalPointsNoirs' => $totalPointsNoirs,
            'totalEnergyKwh' => round($srStats->total_energy ?? 0, 0),
            'totalSrVolume' => round($srStats->total_sr_vol ?? 0, 2),
            'totalMaintenanceCout' => round($maintenanceCout ?? 0, 2),
            'validationCompleteness' => count($uniteIds) > 0 ? round(($signedCount / count($uniteIds)) * 100) : 0,
            'totalUnites' => count($uniteIds),
            'signedUnites' => $signedCount
        ]);
    }

    public function unitesList(Request $request)
    {
        $zoneId = Auth::user()->zone_id;
        $unites = Unite::where('zone_id', $zoneId)->where('is_active', true)->get(['id', 'name', 'code']);
        return response()->json($unites);
    }

    /**
     * Data Flow Tracker — returns daily submission status per Unité → Centre
     * Used by /zone/flux page to supervise data pipeline health
     */
    public function flux(Request $request)
    {
        $month  = (int) $request->query('month', now()->month);
        $year   = (int) $request->query('year', now()->year);
        $zoneId = Auth::user()->zone_id;

        if (!$zoneId) {
            return response()->json(['message' => 'Zone non configurée pour cet utilisateur.'], 403);
        }

        $unites = Unite::where('zone_id', $zoneId)
            ->where('is_active', true)
            ->orderBy('name')
            ->get();

        if ($unites->isEmpty()) {
            return response()->json(['data' => [], 'summary' => $this->emptySummary()]);
        }

        $uniteIds = $unites->pluck('id')->toArray();

        // Fetch all daily records for the period
        $records = DB::table('u2_collecte_daily')
            ->leftJoin('centres',  'u2_collecte_daily.centre_id',  '=', 'centres.id')
            ->leftJoin('communes', 'u2_collecte_daily.commune_id', '=', 'communes.id')
            ->leftJoin('unites',   'u2_collecte_daily.unite_id',   '=', 'unites.id')
            ->whereIn('u2_collecte_daily.unite_id', $uniteIds)
            ->whereMonth('u2_collecte_daily.date_reference', $month)
            ->whereYear('u2_collecte_daily.date_reference', $year)
            ->select(
                'unites.id   as unite_id',
                'unites.name as unite_name',
                'centres.id   as centre_id',
                'centres.name as centre_name',
                'communes.name as commune_name',
                'u2_collecte_daily.id',
                'u2_collecte_daily.date_reference',
                'u2_collecte_daily.status',
                'u2_collecte_daily.rejection_reason',
                'u2_collecte_daily.validated_at',
                'u2_collecte_daily.source_level',
                'u2_collecte_daily.nb_reclamations_total',
                'u2_collecte_daily.nb_interventions_preventives',
                'u2_collecte_daily.nb_interventions_curatives',
                'u2_collecte_daily.volume_collecte_m3'
            )
            ->orderBy('u2_collecte_daily.date_reference', 'desc')
            ->get();

        // ── Build hierarchy: Unité → Centre → submissions[] ──
        $hierarchy = [];
        $summary   = ['total' => 0, 'signed' => 0, 'validated' => 0, 'submitted' => 0, 'rejected' => 0, 'draft' => 0];

        foreach ($records as $row) {
            $uniteKey  = $row->unite_id ?? 0;
            $uniteName = $row->unite_name ?? 'UNITÉ INCONNUE';
            $centreName = $row->centre_name ?? 'CENTRE INCONNU';

            if (!isset($hierarchy[$uniteKey])) {
                $hierarchy[$uniteKey] = [
                    'id'      => $uniteKey,
                    'name'    => $uniteName,
                    'centres' => [],
                ];
            }
            if (!isset($hierarchy[$uniteKey]['centres'][$centreName])) {
                $hierarchy[$uniteKey]['centres'][$centreName] = [
                    'name'        => $centreName,
                    'submissions' => [],
                ];
            }

            $statusKey = $row->status ?? 'draft';
            if (array_key_exists($statusKey, $summary)) $summary[$statusKey]++;
            $summary['total']++;

            $hierarchy[$uniteKey]['centres'][$centreName]['submissions'][] = [
                'id'                           => $row->id,
                'date'                         => $row->date_reference,
                'status'                       => $statusKey,
                'rejection_reason'             => $row->rejection_reason,
                'validated_at'                 => $row->validated_at,
                'source_level'                 => $row->source_level,
                'commune'                      => $row->commune_name,
                'nb_reclamations_total'        => $row->nb_reclamations_total,
                'nb_interventions_preventives' => $row->nb_interventions_preventives,
                'nb_interventions_curatives'   => $row->nb_interventions_curatives,
                'volume_collecte_m3'           => $row->volume_collecte_m3,
            ];
        }

        // Convert to indexed arrays for JSON
        $result = array_values(array_map(function ($u) {
            $u['centres'] = array_values($u['centres']);
            return $u;
        }, $hierarchy));

        // Compute a completion score per unité
        foreach ($result as &$u) {
            $totalSub = 0; $validSub = 0;
            foreach ($u['centres'] as &$c) {
                $totalSub += count($c['submissions']);
                foreach ($c['submissions'] as $s) {
                    if (in_array($s['status'], ['validated', 'signed'])) $validSub++;
                }
                // Compute centre-level status: best status wins
                $statuses = array_column($c['submissions'], 'status');
                if (in_array('signed',    $statuses)) $c['overall_status'] = 'signed';
                elseif (in_array('validated', $statuses)) $c['overall_status'] = 'validated';
                elseif (in_array('submitted', $statuses)) $c['overall_status'] = 'submitted';
                elseif (in_array('rejected',  $statuses)) $c['overall_status'] = 'rejected';
                else $c['overall_status'] = 'draft';
            }
            unset($c);
            $u['completion_pct'] = $totalSub > 0 ? round(($validSub / $totalSub) * 100) : 0;
        }
        unset($u);

        return response()->json([
            'data'    => $result,
            'summary' => $summary,
            'period'  => ['month' => $month, 'year' => $year],
        ]);
    }

    /**
     * Unit Comparison — aggregates key indicators for all units in the zone
     * to allow side-by-side performance analysis.
     */
    public function compare(Request $request)
    {
        $month  = (int) $request->query('month', now()->month);
        $year   = (int) $request->query('year', now()->year);
        $zoneId = Auth::user()->zone_id;

        if (!$zoneId) {
            return response()->json(['message' => 'Zone non configurée.'], 403);
        }

        $unites = Unite::where('zone_id', $zoneId)
            ->where('is_active', true)
            ->orderBy('name')
            ->get();

        $comparison = [];

        foreach ($unites as $unite) {
            // Collecte Data
            $collecte = DB::table('u2_collecte_daily')
                ->where('unite_id', $unite->id)
                ->whereMonth('date_reference', $month)
                ->whereYear('date_reference', $year)
                ->whereIn('status', $this->validStatuses)
                ->selectRaw('
                    SUM(nb_reclamations_total) as reclam_total,
                    SUM(nb_reclamations_traitees) as reclam_traitees,
                    SUM(volume_collecte_m3) as vol_m3,
                    AVG(taux_curage) as avg_taux_curage
                ')
                ->first();

            // SR Data
            $sr = DB::table('u2_sr_exploitation')
                ->where('unite_id', $unite->id)
                ->where('month', $month)
                ->where('year', $year)
                ->whereIn('status', $this->validStatuses)
                ->selectRaw('SUM(volume_releve_m3) as sr_vol_m3, SUM(energie_kwh) as sr_energie')
                ->first();

            // Points Noirs
            $pnCount = DB::table('u2_points_noirs')
                ->where('unite_id', $unite->id)
                ->whereIn('status', $this->validStatuses)
                ->count();

            $comparison[] = [
                'unite_id'   => $unite->id,
                'unite_name' => $unite->name,
                'metrics'    => [
                    'reclamations' => $collecte->reclam_total ?? 0,
                    'taux_traitement' => $collecte->reclam_total > 0 ? round(($collecte->reclam_traitees / $collecte->reclam_total) * 100, 1) : 0,
                    'volume_collecte' => round($collecte->vol_m3 ?? 0, 2),
                    'taux_curage' => round($collecte->avg_taux_curage ?? 0, 1),
                    'volume_sr' => round($sr->sr_vol_m3 ?? 0, 2),
                    'energie_sr' => round($sr->sr_energie ?? 0, 0),
                    'points_noirs' => $pnCount,
                ]
            ];
        }

        return response()->json([
            'data'   => $comparison,
            'period' => ['month' => $month, 'year' => $year]
        ]);
    }

    private function emptySummary(): array
    {
        return ['total' => 0, 'signed' => 0, 'validated' => 0, 'submitted' => 0, 'rejected' => 0, 'draft' => 0];
    }

    public function dashboardBilan(Request $request)
    {
        $month = $request->query('month');
        $year = $request->query('year');
        $zoneId = Auth::user()->zone_id;

        if (!$zoneId) return response()->json(['message' => 'Non autorisé'], 403);

        $unites = Unite::where('zone_id', $zoneId)->where('is_active', true)->get();
        $uniteIds = $unites->pluck('id')->toArray();

        if (empty($uniteIds)) return response()->json(['data' => []], 404);

        $data = [
            'collecte'      => $this->aggregateCollecte($uniteIds, $month, $year),
            'points_noirs'  => $this->aggregatePointsNoirs($uniteIds, $month, $year),
            'gestion_sr'    => $this->aggregateGestionSr($uniteIds, $month, $year),
            'diagnostic_sr' => $this->aggregateDiagnosticSr($uniteIds, $month, $year),
            'maintenance'   => $this->aggregateMaintenance($uniteIds, $month, $year),
            'couts'         => $this->aggregateCouts($uniteIds, $month, $year),
            'period'        => ['month' => $month, 'year' => $year]
        ];

        return response()->json(['data' => $data]);
    }

    private function aggregateCollecte(array $uniteIds, $month, $year)
    {
        $records = DB::table('u2_collecte_daily')
            ->join('unites', 'u2_collecte_daily.unite_id', '=', 'unites.id')
            ->leftJoin('centres', 'u2_collecte_daily.centre_id', '=', 'centres.id')
            ->leftJoin('communes', 'u2_collecte_daily.commune_id', '=', 'communes.id')
            ->whereIn('u2_collecte_daily.unite_id', $uniteIds)
            ->whereMonth('u2_collecte_daily.date_reference', $month)
            ->whereYear('u2_collecte_daily.date_reference', $year)
            ->whereIn('u2_collecte_daily.status', $this->validStatuses)
            ->select(
                'unites.name as unite_name',
                'centres.name as centre_name',
                'communes.name as commune_name',
                'u2_collecte_daily.*'
            )
            ->get();

        return $this->buildZoneHierarchy($records);
    }

    private function aggregatePointsNoirs(array $uniteIds, $month, $year)
    {
        $records = DB::table('u2_points_noirs')
            ->join('unites', 'u2_points_noirs.unite_id', '=', 'unites.id')
            ->leftJoin('centres', 'u2_points_noirs.centre_id', '=', 'centres.id')
            ->whereIn('u2_points_noirs.unite_id', $uniteIds)
            ->whereMonth('u2_points_noirs.date_debut', $month)
            ->whereYear('u2_points_noirs.date_debut', $year)
            ->whereIn('u2_points_noirs.status', $this->validStatuses)
            ->select(
                'unites.name as unite_name',
                'centres.name as centre_name',
                'u2_points_noirs.*'
            )
            ->get();

        $hierarchy = [];
        foreach ($records as $row) {
            $unite = $row->unite_name;
            $centre = $row->centre_name ?: 'HORS CENTRE';
            $commune = $row->commune ?: 'HORS COMMUNE';

            if (!isset($hierarchy[$unite])) $hierarchy[$unite] = [];
            if (!isset($hierarchy[$unite][$centre])) $hierarchy[$unite][$centre] = [];
            
            // For Points Noirs, we aggregate sums per commune
            if (!isset($hierarchy[$unite][$centre][$commune])) {
                $hierarchy[$unite][$centre][$commune] = [
                    'commune'            => $commune,
                    'agglomeration'      => $row->agglomeration ?? 'N/A',
                    'nb_points_noirs'    => (int)($row->nb_points_noirs ?? 1),
                    'estimation_cout_ht' => (float)($row->estimation_cout_ht ?? 0),
                    'nature'             => $row->nature ?? 'Non spécifiée',
                    'frequence'          => $row->frequence ?? 'N/A',
                    'impact'             => $row->impact ?? 'N/A'
                ];
            } else {
                $hierarchy[$unite][$centre][$commune]['nb_points_noirs'] += (int)($row->nb_points_noirs ?? 1);
                $hierarchy[$unite][$centre][$commune]['estimation_cout_ht'] += (float)($row->estimation_cout_ht ?? 0);
            }
        }
        return $hierarchy;
    }

    private function aggregateGestionSr(array $uniteIds, $month, $year)
    {
        $records = DB::table('u2_sr_exploitation')
            ->join('unites', 'u2_sr_exploitation.unite_id', '=', 'unites.id')
            ->join('u2_sr_statique', 'u2_sr_exploitation.u2_sr_statique_id', '=', 'u2_sr_statique.id')
            ->leftJoin('centres', 'u2_sr_statique.source_id', '=', 'centres.id')
            ->whereIn('u2_sr_exploitation.unite_id', $uniteIds)
            ->where('u2_sr_exploitation.month', $month)
            ->where('u2_sr_exploitation.year', $year)
            ->whereIn('u2_sr_exploitation.status', $this->validStatuses)
            ->select(
                'unites.name as unite_name',
                'u2_sr_statique.nom_sr as sr_name',
                'centres.name as centre_name',
                'u2_sr_exploitation.*'
            )
            ->get();
            
        $hierarchy = [];
        foreach ($records as $row) {
            $unite = $row->unite_name;
            $centre = $row->centre_name ?: 'HORS CENTRE';
            $sr = $row->sr_name;
            
            if (!isset($hierarchy[$unite])) $hierarchy[$unite] = [];
            if (!isset($hierarchy[$unite][$centre])) $hierarchy[$unite][$centre] = [];
            $hierarchy[$unite][$centre][$sr] = (array) $row;
        }
        return $hierarchy;
    }

    private function aggregateDiagnosticSr(array $uniteIds, $month, $year)
    {
        // Aggregate Stops (Arrêts)
        $arrets = DB::table('u2_sr_arrets')
            ->join('unites', 'u2_sr_arrets.unite_id', '=', 'unites.id')
            ->join('u2_sr_statique', 'u2_sr_arrets.u2_sr_statique_id', '=', 'u2_sr_statique.id')
            ->leftJoin('centres', 'u2_sr_arrets.centre_id', '=', 'centres.id')
            ->whereIn('u2_sr_arrets.unite_id', $uniteIds)
            ->whereMonth('u2_sr_arrets.date_arret', $month)
            ->whereYear('u2_sr_arrets.date_arret', $year)
            ->whereIn('u2_sr_arrets.status', $this->validStatuses)
            ->select(
                'unites.name as unite_name',
                'centres.name as centre_name',
                'u2_sr_statique.nom_sr as sr_name',
                'u2_sr_arrets.*'
            )
            ->get();

        $hierarchy = [];
        foreach ($arrets as $row) {
            $unite = $row->unite_name;
            $centre = $row->centre_name ?: 'HORS CENTRE';
            $sr = $row->sr_name;

            if (!isset($hierarchy[$unite])) $hierarchy[$unite] = [];
            if (!isset($hierarchy[$unite][$centre])) $hierarchy[$unite][$centre] = [];
            
            if (!isset($hierarchy[$unite][$centre][$sr])) {
                $hierarchy[$unite][$centre][$sr] = [
                    'nb_arrets' => 1,
                    'duree_arret_h' => 0, // Not explicitly in schema, possibly calculated or missing
                    'cause' => $row->motifs ?? 'Inconnue',
                    'is_monthly_summary' => true
                ];
            } else {
                $hierarchy[$unite][$centre][$sr]['nb_arrets'] += 1;
            }
        }
        return $hierarchy;
    }

    private function aggregateMaintenance(array $uniteIds, $month, $year)
    {
        $records = DB::table('u2_maintenance_bilan')
            ->join('unites', 'u2_maintenance_bilan.unite_id', '=', 'unites.id')
            ->whereIn('u2_maintenance_bilan.unite_id', $uniteIds)
            ->where('u2_maintenance_bilan.month', $month)
            ->where('u2_maintenance_bilan.year', $year)
            ->whereIn('u2_maintenance_bilan.status', $this->validStatuses)
            ->select(
                'unites.name as unite_name',
                'u2_maintenance_bilan.*'
            )
            ->get();

        $hierarchy = [];
        foreach ($records as $row) {
            $unite = $row->unite_name;
            $centre = 'MAINTENANCE'; // Maintenance is often global to unit or specific to ouvrage
            $ouvrage = $row->step_sr_name ?: 'DIVERS';

            if (!isset($hierarchy[$unite])) $hierarchy[$unite] = [];
            if (!isset($hierarchy[$unite][$centre])) $hierarchy[$unite][$centre] = [];
            
            // We can't easily group disparate interventions, so we show them as rows if few, or aggregate
            $hierarchy[$unite][$centre][$ouvrage . '_' . $row->id] = (array) $row;
        }
        return $hierarchy;
    }

    private function aggregateCouts(array $uniteIds, $month, $year)
    {
        $hierarchy = [];

        // 1. Costs from Centres
        $centres = DB::table('u2_couts_frais_centres')
            ->join('unites', 'u2_couts_frais_centres.unite_id', '=', 'unites.id')
            ->join('centres', 'u2_couts_frais_centres.centre_id', '=', 'centres.id')
            ->whereIn('u2_couts_frais_centres.unite_id', $uniteIds)
            ->where('month', $month)
            ->where('year', $year)
            ->select('unites.name as unite_name', 'centres.name as centre_name', 'u2_couts_frais_centres.*')
            ->get();

        foreach ($centres as $c) {
            $u = $c->unite_name;
            $ctr = $c->centre_name;
            if (!isset($hierarchy[$u])) $hierarchy[$u] = [];
            if (!isset($hierarchy[$u][$ctr])) $hierarchy[$u][$ctr] = [];
            
            $personnel = (float)($c->frais_personnel_cadre + $c->frais_personnel_maitrise + $c->frais_personnel_execution);
            $maintenance = (float)($c-> prestations_exterieures + $c->achats_pdr + $c->achats_materiels_materiaux + $c->achats_outillages);
            
            $hierarchy[$u][$ctr]['EXPLOITATION'] = [
                'cost_personnel_da' => $personnel,
                'cost_energy_da'    => 0, // Energy often handled separately in U2
                'cost_maintenance_da'=> $maintenance,
                'cost_other_da'      => (float)$c->total_general_da - ($personnel + $maintenance),
                'total_da'           => (float)$c->total_general_da,
                'volume_epure_m3'    => 0,
                'volume_releve_m3'   => 0,
                'volume_collecte_m3' => 0
            ];
        }

        // 2. Ratios (Volumes)
        $ratios = DB::table('u2_ratios_exploitation')
            ->join('unites', 'u2_ratios_exploitation.unite_id', '=', 'unites.id')
            ->whereIn('u2_ratios_exploitation.unite_id', $uniteIds)
            ->where('month', $month)
            ->where('year', $year)
            ->select('unites.name as unite_name', 'u2_ratios_exploitation.*')
            ->get();

        foreach ($ratios as $r) {
            $u = $r->unite_name;
            if (!isset($hierarchy[$u])) $hierarchy[$u] = [];
            
            // If no centre exists for this unit yet, create a placeholder
            if (empty($hierarchy[$u])) {
                $hierarchy[$u]['DIRECTION'] = ['EXPLOITATION' => []];
            }
            
            $firstCentre = array_key_first($hierarchy[$u]);
            if (!isset($hierarchy[$u][$firstCentre]['EXPLOITATION'])) {
                $hierarchy[$u][$firstCentre]['EXPLOITATION'] = [];
            }
            
            $hierarchy[$u][$firstCentre]['EXPLOITATION']['volume_epure_m3'] = (float)$r->volume_epure_m3;
            $hierarchy[$u][$firstCentre]['EXPLOITATION']['volume_releve_m3'] = (float)$r->volume_releve_m3;
            $hierarchy[$u][$firstCentre]['EXPLOITATION']['volume_collecte_m3'] = (float)$r->volume_collecte_m3;
        }

        return $hierarchy;
    }

    private function buildZoneHierarchy($records)
    {
        $hierarchy = [];

        foreach ($records as $row) {
            $unite = $row->unite_name ?? 'UNITÉ INCONNUE';
            $centre = $row->centre_name ?? 'CENTRE INCONNU';
            $commune = $row->commune_name ?? 'HORS COMMUNE';

            if (!isset($hierarchy[$unite])) {
                $hierarchy[$unite] = [];
            }
            if (!isset($hierarchy[$unite][$centre])) {
                $hierarchy[$unite][$centre] = [];
            }

            if (!isset($hierarchy[$unite][$centre][$commune])) {
                $hierarchy[$unite][$centre][$commune] = (array) $row;
                // Ensure initial numeric fields are cast
                foreach($hierarchy[$unite][$centre][$commune] as $k => $v) {
                    if (str_starts_with($k, 'nb_') || str_ends_with($k, '_m3') || str_ends_with($k, '_ml')) {
                        $hierarchy[$unite][$centre][$commune][$k] = (float)$v;
                    }
                }
            } else {
                // Professional Summation Logic for all possible fields
                $numericFields = [
                    'nb_reclamations_total', 'nb_reclamations_traitees', 'nb_reclamations_non_traitees',
                    'nb_obstructions', 'nb_debordements', 'nb_obstructions_traitees', 'nb_debordements_traitees',
                    'nb_interventions_preventives', 'nb_interventions_curatives',
                    'volume_collecte_m3', 'dechets_evacues_m3', 'lineaire_reseau_cure_ml',
                    'nb_regards_cures', 'nb_avaloirs_cures', 'caniveaux_cures_ml'
                ];

                foreach($numericFields as $field) {
                    if (isset($row->$field)) {
                        $hierarchy[$unite][$centre][$commune][$field] = 
                            ($hierarchy[$unite][$centre][$commune][$field] ?? 0) + (float)$row->$field;
                    }
                }
            }
        }

        return $hierarchy;
    }
}
