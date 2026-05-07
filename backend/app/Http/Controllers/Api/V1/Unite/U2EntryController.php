<?php

namespace App\Http\Controllers\Api\V1\Unite;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Http\Traits\ApiResponse;

class U2EntryController extends Controller
{
    use ApiResponse;

    /**
     * Store a new SR Statique record (Manual entry at Unit level)
     * @param Request $request Technical specifications of the lifting station
     * @return \Illuminate\Http\JsonResponse
     */
    public function storeSrStatique(Request $request)
    {
        $validated = $request->validate([
            'nom_sr'              => 'required|string|max:255',
            'localisation'        => 'nullable|string',
            'annee_service'       => 'nullable|integer',
            'annee_transfert_ona' => 'nullable|integer',
            'etat'                => 'nullable|string',
            'nb_pompes_n_plus_1'  => 'nullable|integer',
            'nb_pompes_arret'     => 'nullable|integer',
            'nb_pompes_marche'    => 'nullable|integer',
            'type_pompage'        => 'nullable|string',
            'destination_eaux'    => 'nullable|string',
            'impact'              => 'nullable|string',
            // Pump details
            'p1_hmt' => 'nullable|numeric', 'p1_debit' => 'nullable|numeric', 'p1_puissance' => 'nullable|numeric',
            'p2_hmt' => 'nullable|numeric', 'p2_debit' => 'nullable|numeric', 'p2_puissance' => 'nullable|numeric',
            'p3_hmt' => 'nullable|numeric', 'p3_debit' => 'nullable|numeric', 'p3_puissance' => 'nullable|numeric',
            'p4_hmt' => 'nullable|numeric', 'p4_debit' => 'nullable|numeric', 'p4_puissance' => 'nullable|numeric',
        ]);

        $validated['unite_id']    = auth()->user()->unite_id;
        $validated['source_level'] = 'centre_sr';
        $validated['source_table'] = 'manual';
        $validated['source_id']   = 0;
        $validated['status']      = 'draft';

        $record = \App\Models\Unite\U2SrStatique::create($validated);

        return $this->success($record, 'Station de Relevage créée avec succès', 201);
    }

    /**
     * Store a new SR Diagnostic report
     * @param Request $request Diagnostic data including equipment state
     * @return \Illuminate\Http\JsonResponse
     */
    public function storeDiagnostic(Request $request)
    {
        $validated = $request->validate([
            'u2_sr_statique_id'       => 'required|exists:u2_sr_statique,id',
            'nom_sr'                  => 'required|string|max:255',
            'commune'                 => 'nullable|string|max:255',
            'adresse'                 => 'nullable|string|max:255',
            'ouvrage'                 => 'required|string|max:255',
            'equipement'              => 'required|string|max:255',
            'quantite'                => 'required|integer|min:0',
            'caracteristiques_marque' => 'nullable|string',
            'etat_detaille'           => 'required|string|max:255',
        ]);

        $validated['unite_id']   = auth()->user()->unite_id;
        $validated['created_by'] = auth()->id();
        $validated['status']     = 'draft';

        $diagnostic = \App\Models\Unite\U2SrDiagnostic::create($validated);

        return $this->success($diagnostic, 'Diagnostic enregistré avec succès', 201);
    }

    /**
     * Store a new Maintenance Bilan record for STEP or SR
     * @param Request $request Intervention details and costs
     * @return \Illuminate\Http\JsonResponse
     */
    public function storeMaintenance(Request $request)
    {
        $validated = $request->validate([
            'step_sr_name'          => 'required|string|max:255',
            'ouvrage'               => 'nullable|string|max:255',
            'lieu_intervention'     => 'nullable|string|max:255',
            'designation_operation' => 'nullable|string|max:255',
            'nature_intervention'   => 'required|in:preventive,curative',
            'causes'                => 'nullable|string',
            'couts_directs_da'      => 'required|numeric|min:0',
            'observations'          => 'nullable|string',
            'month'                 => 'required|integer|between:1,12',
            'year'                  => 'required|integer',
        ]);

        $validated['unite_id'] = auth()->user()->unite_id;
        $validated['status']   = 'draft';

        $record = \App\Models\Unite\U2MaintenanceBilan::create($validated);

        return $this->success($record, 'Maintenance enregistrée avec succès', 201);
    }

    /**
     * Store a new SR Exploitation record (Volumes and Energy)
     * @param Request $request Daily or monthly exploitation data
     * @return \Illuminate\Http\JsonResponse
     */
    public function storeSrExploitation(Request $request)
    {
        $validated = $request->validate([
            'nom_sr'             => 'required|string|max:255',
            'date'               => 'required|date',
            'month'              => 'nullable|integer|between:1,12',
            'year'               => 'nullable|integer',
            'volume_releve_m3'   => 'required|numeric',
            'dechets_extraits_m3' => 'required|numeric',
            'energie_kwh'        => 'required|numeric',
        ]);

        if (empty($validated['month']) || empty($validated['year'])) {
            $date = \Carbon\Carbon::parse($validated['date']);
            $validated['month'] = $date->month;
            $validated['year'] = $date->year;
        }

        // Try to link to an existing U2SrStatique entry by name
        $uniteId = auth()->user()->unite_id;
        $statique = \App\Models\Unite\U2SrStatique::where('unite_id', $uniteId)
            ->where('nom_sr', $validated['nom_sr'])
            ->first();

        $validated['u2_sr_statique_id'] = $statique?->id;
        $validated['unite_id']          = $uniteId;
        $validated['source_level']      = 'centre_sr';
        $validated['source_id']         = 0;
        $validated['status']            = 'draft';

        $record = \App\Models\Unite\U2SrExploitation::create($validated);

        return $this->success($record, 'Données d\'exploitation enregistrées', 201);
    }

    /**
     * Store a new SR Shutdown (Arrêt) record
     * @param Request $request Shutdown reasons and impact
     * @return \Illuminate\Http\JsonResponse
     */
    public function storeSrArret(Request $request)
    {
        $validated = $request->validate([
            'u2_sr_statique_id'          => 'required|exists:u2_sr_statique,id',
            'date_arret'                 => 'required|date',
            'motifs'                     => 'required|string|max:500',
            'impact'                     => 'nullable|string',
            'actions_entreprises'        => 'nullable|string',
            'date_previsionnelle_remise' => 'nullable|date',
        ]);

        $statique = \App\Models\Unite\U2SrStatique::findOrFail($validated['u2_sr_statique_id']);

        $validated['unite_id']     = auth()->user()->unite_id;
        $validated['source_level'] = 'centre_sr';
        $validated['source_id']    = 0;
        $validated['nom_sr']       = $statique->nom_sr;
        $validated['localisation'] = $statique->localisation;
        $validated['status']       = 'draft';

        $record = \App\Models\Unite\U2SrArret::create($validated);

        return $this->success($record, 'Arrêt SR enregistré avec succès', 201);
    }

    /**
     * Store SR Highlights (Faits Marquants) such as transfers or declassifications
     * @param Request $request Array of highlighted events
     * @return \Illuminate\Http\JsonResponse
     */
    public function storeSrHighlights(Request $request)
    {
        $validated = $request->validate([
            'date'                => 'required|date',
            'month'               => 'nullable|integer|between:1,12',
            'year'                => 'nullable|integer',
            'sr_transferees'      => 'nullable|array',
            'sr_declassees'       => 'nullable|array',
            'sr_delocalisees'     => 'nullable|array',
            'rehabilitation_data' => 'nullable|array',
            'rehabilitation_data.*.sr_name'  => 'required_with:rehabilitation_data|string',
            'rehabilitation_data.*.organism' => 'nullable|string',
        ]);

        if (empty($validated['month']) || empty($validated['year'])) {
            $date = \Carbon\Carbon::parse($validated['date']);
            $validated['month'] = $date->month;
            $validated['year'] = $date->year;
        }

        $validated['unite_id']     = auth()->user()->unite_id;
        $validated['source_level'] = 'centre';
        $validated['source_id']    = 0;
        $validated['source_table'] = 'u2_sr_highlights';
        $validated['status']       = 'draft';

        $record = \App\Models\Unite\U2SrHighlight::create($validated);

        return $this->success($record, 'Faits marquants enregistrés avec succès', 201);
    }

    /**
     * Store a new STEP Energy Consumption record with technical ratios
     * @param Request $request Energy metrics (PMD, Active, Reactive)
     * @return \Illuminate\Http\JsonResponse
     */
    public function storeEnergieStep(Request $request)
    {
        $data = $request->all();
        // Convert empty strings to null for nullable decimals
        if (isset($data['rapport_q_p']) && $data['rapport_q_p'] === '') $data['rapport_q_p'] = null;
        if (isset($data['taux_consommation_kwh_m3']) && $data['taux_consommation_kwh_m3'] === '') $data['taux_consommation_kwh_m3'] = null;

        $validator = \Illuminate\Support\Facades\Validator::make($data, [
            'station_epuration_name'   => 'required|string|max:255',
            'pmd_kw'                   => 'required|numeric|min:0',
            'energie_active_kwh'       => 'required|numeric|min:0',
            'energie_reactive_kvarh'   => 'required|numeric|min:0',
            'pma_kw'                   => 'required|numeric|min:0',
            'rapport_q_p'              => 'nullable|numeric|min:0',
            'montant_facture_da'       => 'required|numeric|min:0',
            'taux_consommation_kwh_m3' => 'nullable|numeric|min:0',
            'month'                    => 'required|integer|between:1,12',
            'year'                     => 'required|integer',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $validated = $validator->validated();

        $validated['unite_id'] = auth()->user()->unite_id;
        $validated['status']   = 'draft';

        $record = \App\Models\Unite\U2EnergieStep::create($validated);

        return $this->success($record, 'Consommation d\'énergie STEP enregistrée', 201);
    }

    /**
     * Store a new SR Energy Consumption record with technical ratios
     * @param Request $request Energy metrics and invoice data
     * @return \Illuminate\Http\JsonResponse
     */
    public function storeEnergieSr(Request $request)
    {
        $data = $request->all();
        // Convert empty strings to null for nullable decimals
        if (isset($data['rapport_q_p']) && $data['rapport_q_p'] === '') $data['rapport_q_p'] = null;
        if (isset($data['taux_consommation_kwh_m3']) && $data['taux_consommation_kwh_m3'] === '') $data['taux_consommation_kwh_m3'] = null;

        $validator = \Illuminate\Support\Facades\Validator::make($data, [
            'station_relevage_name'    => 'required|string|max:255',
            'pmd_kw'                   => 'required|numeric|min:0',
            'energie_active_kwh'       => 'required|numeric|min:0',
            'energie_reactive_kvarh'   => 'required|numeric|min:0',
            'pma_kw'                   => 'required|numeric|min:0',
            'rapport_q_p'              => 'nullable|numeric|min:0',
            'montant_facture_da'       => 'required|numeric|min:0',
            'taux_consommation_kwh_m3' => 'nullable|numeric|min:0',
            'month'                    => 'required|integer|between:1,12',
            'year'                     => 'required|integer',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $validated = $validator->validated();

        $validated['unite_id'] = auth()->user()->unite_id;
        $validated['status']   = 'draft';

        $record = \App\Models\Unite\U2EnergieSr::create($validated);

        return $this->success($record, 'Consommation d\'énergie SR enregistrée', 201);
    }


}
