<?php

namespace App\Http\Controllers\Api\V1\Unite;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Unite\U2CoutsFraisStep;
use Illuminate\Support\Facades\DB;
use App\Http\Traits\ApiResponse;

class FraisStepController extends Controller
{
    use ApiResponse;

    /**
     * Retrieve all STEPs (Wastewater Treatment Plants) and their associated operating costs
     * @param Request $request Filter for month and year
     * @return \Illuminate\Http\JsonResponse List of costs per STEP including personnel, energy, and chemicals
     */
    public function index(Request $request)
    {
        $unite = $request->user()->unite;
        if (!$unite) {
            return $this->error('Unité non trouvée pour cet utilisateur.', [], 404);
        }

        $month = $request->query('month', date('n'));
        $year = $request->query('year', date('Y'));

        // Since there is no static 'steps' table, we get all unique STEP names 
        // that this Unité has ever entered in u2_couts_frais_step or u2_energie_step
        $historicalSteps = DB::table('u2_couts_frais_step')
            ->where('unite_id', $unite->id)
            ->distinct()
            ->pluck('step_name')
            ->toArray();

        // Also check if any new STEPs were added in Energie
        $energieSteps = DB::table('u2_energie_step')
            ->where('unite_id', $unite->id)
            ->distinct()
            ->pluck('station_epuration_name')
            ->toArray();

        $allStepNames = array_unique(array_merge($historicalSteps, $energieSteps));

        // Fetch existing cost entries for this specific period
        $existingCosts = U2CoutsFraisStep::where('unite_id', $unite->id)
            ->where('month', $month)
            ->where('year', $year)
            ->get()
            ->keyBy('step_name');

        $formData = [];

        foreach ($allStepNames as $stepName) {
            $cost = $existingCosts->get($stepName);
            $formData[] = [
                'step_name' => $stepName,
                'step_code' => $cost ? $cost->step_code : null,
                
                // Personnel
                'cadre_da' => $cost ? $cost->cadre_da : 0,
                'maitrise_da' => $cost ? $cost->maitrise_da : 0,
                'execution_da' => $cost ? $cost->execution_da : 0,
                
                // Energie
                'energie_facture_da' => $cost ? $cost->energie_facture_da : 0,
                
                // Maintenance
                'pieces_rechanges_da' => $cost ? $cost->pieces_rechanges_da : 0,
                'petit_equipement_da' => $cost ? $cost->petit_equipement_da : 0,
                'materiel_outillage_da' => $cost ? $cost->materiel_outillage_da : 0,
                'prestations_exterieures_da' => $cost ? $cost->prestations_exterieures_da : 0,
                
                // Chimique
                'produits_chimiques_da' => $cost ? $cost->produits_chimiques_da : 0,
                'reactifs_labo_da' => $cost ? $cost->reactifs_labo_da : 0,
                
                // Autres
                'carburants_lubrifiants_da' => $cost ? $cost->carburants_lubrifiants_da : 0,
                'epi_da' => $cost ? $cost->epi_da : 0,
                'quincaillerie_da' => $cost ? $cost->quincaillerie_da : 0,
                
                'total_da' => $cost ? $cost->total_da : 0
            ];
        }

        return $this->success([
            'data' => $formData,
            'period' => ['month' => $month, 'year' => $year]
        ], 'Frais récupérés avec succès.');
    }

    /**
     * Bulk store or update operating costs for multiple STEPs
     * @param Request $request Array of cost metrics (Personnel, Energy, Maintenance, Chemicals)
     * @return \Illuminate\Http\JsonResponse
     */
    public function store(Request $request)
    {
        $unite = $request->user()->unite;
        if (!$unite) {
            return $this->error('Unité non trouvée pour cet utilisateur.', [], 404);
        }

        $validated = $request->validate([
            'month' => 'required|integer|between:1,12',
            'year' => 'required|integer|digits:4',
            'frais' => 'required|array',
            'frais.*.step_name' => 'required|string',
            'frais.*.step_code' => 'nullable|string',
            // numeric validations
            'frais.*.cadre_da' => 'nullable|numeric|min:0',
            'frais.*.maitrise_da' => 'nullable|numeric|min:0',
            'frais.*.execution_da' => 'nullable|numeric|min:0',
            'frais.*.energie_facture_da' => 'nullable|numeric|min:0',
            'frais.*.pieces_rechanges_da' => 'nullable|numeric|min:0',
            'frais.*.petit_equipement_da' => 'nullable|numeric|min:0',
            'frais.*.materiel_outillage_da' => 'nullable|numeric|min:0',
            'frais.*.prestations_exterieures_da' => 'nullable|numeric|min:0',
            'frais.*.produits_chimiques_da' => 'nullable|numeric|min:0',
            'frais.*.reactifs_labo_da' => 'nullable|numeric|min:0',
            'frais.*.carburants_lubrifiants_da' => 'nullable|numeric|min:0',
            'frais.*.epi_da' => 'nullable|numeric|min:0',
            'frais.*.quincaillerie_da' => 'nullable|numeric|min:0',
        ]);

        $month = $validated['month'];
        $year = $validated['year'];

        DB::beginTransaction();
        try {
            foreach ($validated['frais'] as $frai) {
                U2CoutsFraisStep::updateOrCreate(
                    [
                        'unite_id' => $unite->id,
                        'step_name' => $frai['step_name'],
                        'month' => $month,
                        'year' => $year,
                    ],
                    [
                        'step_code' => $frai['step_code'] ?? null,
                        'cadre_da' => $frai['cadre_da'] ?? 0,
                        'maitrise_da' => $frai['maitrise_da'] ?? 0,
                        'execution_da' => $frai['execution_da'] ?? 0,
                        'energie_facture_da' => $frai['energie_facture_da'] ?? 0,
                        'pieces_rechanges_da' => $frai['pieces_rechanges_da'] ?? 0,
                        'petit_equipement_da' => $frai['petit_equipement_da'] ?? 0,
                        'materiel_outillage_da' => $frai['materiel_outillage_da'] ?? 0,
                        'prestations_exterieures_da' => $frai['prestations_exterieures_da'] ?? 0,
                        'produits_chimiques_da' => $frai['produits_chimiques_da'] ?? 0,
                        'reactifs_labo_da' => $frai['reactifs_labo_da'] ?? 0,
                        'carburants_lubrifiants_da' => $frai['carburants_lubrifiants_da'] ?? 0,
                        'epi_da' => $frai['epi_da'] ?? 0,
                        'quincaillerie_da' => $frai['quincaillerie_da'] ?? 0,
                        'status' => 'draft',
                    ]
                );
            }

            DB::commit();
            return $this->success(null, 'Frais STEP enregistrés avec succès.');
        } catch (\Exception $e) {
            DB::rollBack();
            return $this->error('Erreur lors de la sauvegarde: ' . $e->getMessage(), [], 500);
        }
    }
}
