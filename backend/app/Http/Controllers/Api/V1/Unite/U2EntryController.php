<?php

namespace App\Http\Controllers\Api\V1\Unite;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Unite\U2SrStatique;
use App\Models\U2SrDiagnostic;
use App\Models\U2MaintenanceBilan;
use App\Http\Traits\ApiResponse;

class U2EntryController extends Controller
{
    use ApiResponse;

    /**
     * Store a new SR Statique record (Manual entry at Unit level).
     */
    public function storeSrStatique(Request $request)
    {
        $validated = $request->validate([
            'nom_sr' => 'required|string',
            'localisation' => 'nullable|string',
            'annee_service' => 'nullable|integer',
            'annee_transfert_ona' => 'nullable|integer',
            'etat' => 'nullable|string',
            'nb_pompes_n_plus_1' => 'nullable|integer',
            'nb_pompes_arret' => 'nullable|integer',
            'nb_pompes_marche' => 'nullable|integer',
            'type_pompage' => 'nullable|string',
            'destination_eaux' => 'nullable|string',
            'impact' => 'nullable|string',
            // Pump details
            'p1_hmt' => 'nullable|numeric', 'p1_debit' => 'nullable|numeric', 'p1_puissance' => 'nullable|numeric',
            'p2_hmt' => 'nullable|numeric', 'p2_debit' => 'nullable|numeric', 'p2_puissance' => 'nullable|numeric',
            'p3_hmt' => 'nullable|numeric', 'p3_debit' => 'nullable|numeric', 'p3_puissance' => 'nullable|numeric',
            'p4_hmt' => 'nullable|numeric', 'p4_debit' => 'nullable|numeric', 'p4_puissance' => 'nullable|numeric',
        ]);

        $validated['unite_id'] = auth()->user()->unite_id;
        $validated['source_level'] = 'centre_sr'; // Manual entry at Unit level
        $validated['source_table'] = 'manual';
        $validated['source_id'] = 0;
        $validated['status'] = 'draft';

        $record = U2SrStatique::create($validated);

        return $this->success($record, 'Station de Relevage créée avec succès', 201);
    }

    /**
     * Store a new SR Diagnostic.
     */
    public function storeDiagnostic(Request $request)
    {
        $validated = $request->validate([
            'u2_sr_statique_id' => 'required|exists:u2_sr_statique,id',
            'nom_sr' => 'required|string',
            'ouvrage' => 'required|string',
            'equipement' => 'required|string',
            'quantite' => 'required|integer',
            'caracteristiques_marque' => 'nullable|string',
            'etat_detaille' => 'required|string',
        ]);

        $validated['unite_id'] = auth()->user()->unite_id;
        $validated['status'] = 'draft';

        $diagnostic = U2SrDiagnostic::create($validated);

        return $this->success($diagnostic, 'Diagnostic recorded', 201);
    }

    /**
     * Store a new Maintenance Bilan.
     */
    public function storeMaintenance(Request $request)
    {
        $validated = $request->validate([
            'step_sr_name' => 'required|string',
            'nature_intervention' => 'required|in:preventive,curative',
            'month' => 'required|integer|between:1,12',
            'year' => 'required|integer',
            'couts_directs_da' => 'required|numeric',
            'designation_operation' => 'nullable|string',
            'causes' => 'nullable|string',
        ]);

        $validated['unite_id'] = auth()->user()->unite_id;
        $validated['status'] = 'draft';

        $maintenance = U2MaintenanceBilan::create($validated);

        return response()->json(['success' => true, 'message' => 'Maintenance record created.']);
    }

    /**
     * Complete missing cost fields for Centre costs.
     * POST /api/v1/unite/couts/centres/{id}/complete
     */
    public function completeCentresCosts(int $id, Request $request): JsonResponse
    {
        $record = \App\Models\Unite\U2CoutsFraisCentre::findOrFail($id);
        
        $this->authorize('update', $record);

        // Only allow updating nullable fields
        $allowedFields = ['salaires', 'electricite', 'eau', 'carburant', 'maintenance', 'autres'];
        $updates = [];

        foreach ($allowedFields as $field) {
            if ($request->has($field) && is_null($record->{$field})) {
                $updates[$field] = $request->input($field);
            }
        }

        if (empty($updates)) {
            return response()->json(['success' => false, 'message' => 'No completable fields provided.'], 422);
        }

        $record->update($updates);

        return response()->json(['success' => true, 'message' => 'Centre costs completed successfully.', 'data' => $record]);
    }

    /**
     * Store a new SR Exploitation record (Manual entry at Unit level).
     */
    public function storeSrExploitation(Request $request)
    {
        $validated = $request->validate([
            'u2_sr_statique_id' => 'required|exists:u2_sr_statique,id',
            'month' => 'required|integer|between:1,12',
            'year' => 'required|integer',
            'volume_releve_m3' => 'required|numeric',
            'dechets_extraits_m3' => 'required|numeric',
            'energie_kwh' => 'required|numeric',
        ]);

        $validated['unite_id'] = auth()->user()->unite_id;
        $validated['source_level'] = 'centre_sr';
        $validated['source_id'] = 0; // Manual
        $validated['status'] = 'draft';

        $record = \App\Models\Unite\U2SrExploitation::create($validated);

        return $this->success($record, 'Données d\'exploitation enregistrées', 201);
    }

    /**
     * Store a new SR Arrêt (Shutdown) record (Manual entry at Unit level).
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

        $validated['unite_id']   = auth()->user()->unite_id;
        $validated['source_level'] = 'manual';
        $validated['source_id']  = 0;
        $validated['nom_sr']     = $statique->nom_sr;
        $validated['localisation'] = $statique->localisation;
        $validated['status']     = 'draft';

        $record = \App\Models\Unite\U2SrArret::create($validated);

        return $this->success($record, 'Arrêt SR enregistré avec succès', 201);
    }

    /**
     * Store manual SR Highlights (Faits Marquants) record at Unit level.
     */
    public function storeSrHighlights(Request $request)
    {
        $validated = $request->validate([
            'month'               => 'required|integer|between:1,12',
            'year'                => 'required|integer',
            'sr_transferees'      => 'nullable|array',
            'sr_declassees'       => 'nullable|array',
            'sr_delocalisees'     => 'nullable|array',
            'rehabilitation_data' => 'nullable|array',
            'rehabilitation_data.*.sr_name'  => 'required_with:rehabilitation_data|string',
            'rehabilitation_data.*.organism' => 'nullable|string',
        ]);

        $validated['unite_id']    = auth()->user()->unite_id;
        $validated['source_level'] = 'manual';
        $validated['source_id']   = 0;
        $validated['source_table'] = 'u2_sr_highlights';
        $validated['status']      = 'draft';

        $record = \App\Models\Unite\U2SrHighlight::create($validated);

        return $this->success($record, 'Faits marquants enregistrés avec succès', 201);
    }

    /**
     * Complete missing cost fields for SR costs.
     * POST /api/v1/unite/couts/sr/{id}/complete
     */
    public function completeSrCosts(int $id, Request $request): JsonResponse
    {
        $record = \App\Models\Unite\U2CoutsFraisSr::findOrFail($id);
        
        $this->authorize('update', $record);

        // Only allow updating nullable fields
        $allowedFields = ['salaires', 'electricite', 'carburant', 'maintenance', 'autres'];
        $updates = [];

        foreach ($allowedFields as $field) {
            if ($request->has($field) && is_null($record->{$field})) {
                $updates[$field] = $request->input($field);
            }
        }

        if (empty($updates)) {
            return response()->json(['success' => false, 'message' => 'No completable fields provided.'], 422);
        }

        $record->update($updates);

        return response()->json(['success' => true, 'message' => 'SR costs completed successfully.', 'data' => $record]);
    }
}
