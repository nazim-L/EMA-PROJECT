<?php

namespace App\Http\Requests\Api\V1\Centre;

use Illuminate\Foundation\Http\FormRequest;

class UpdateDailyInterventionsRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'nb_reclamations_total' => 'nullable|integer|min:0',
            'nature_reclamations' => 'nullable|string|max:255',
            'nb_reclamations_traitees' => 'nullable|integer|min:0',
            'nb_reclamations_non_traitees' => 'nullable|integer|min:0',
            
            'nb_obstructions' => 'nullable|integer|min:0',
            'nb_debordements' => 'nullable|integer|min:0',
            'nb_obstructions_traitees' => 'nullable|integer|min:0',
            'nb_debordements_traitees' => 'nullable|integer|min:0',

            'nb_interventions_preventives' => 'nullable|integer|min:0',
            'nb_interventions_curatives' => 'nullable|integer|min:0',

            'lineaire_gere_km' => 'nullable|numeric|min:0',
            'lineaire_reseau_cure_ml' => 'nullable|numeric|min:0',
            'taux_curage' => 'nullable|numeric|min:0',
            'nb_regards_cures' => 'nullable|integer|min:0',
            'nb_avaloirs_cures' => 'nullable|integer|min:0',
            'caniveaux_cures_ml' => 'nullable|numeric|min:0',
            'volume_collecte_m3' => 'nullable|numeric|min:0',
            'dechets_evacues_m3' => 'nullable|numeric|min:0',
            'dechets_preventives_m3' => 'nullable|numeric|min:0',
            'dechets_curatives_m3' => 'nullable|numeric|min:0',
        ];
    }
}
