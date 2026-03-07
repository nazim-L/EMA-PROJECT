<?php

namespace App\Http\Requests\Api\V1\CentreSr;

use Illuminate\Foundation\Http\FormRequest;

class StoreSrRequest extends FormRequest
{
    public function authorize()
    {
        return true; // Auth handled by middleware/policy
    }

    public function rules()
    {
        return [
            'code' => 'required|string|unique:srs,code,' . $this->route('sr'), // Ignore self on update if reused
            'name' => 'required|string|max:255',
            'commune' => 'required|string|max:255',
            'location' => 'nullable|string',
            'capacity_nominal_m3h' => 'nullable|numeric|min:0',
            'hmt_m' => 'nullable|numeric|min:0',
            'power_installed_kw' => 'nullable|numeric|min:0',
            'number_of_pumps' => 'required|integer|min:0',
            'nb_pompes_marche' => 'nullable|integer|min:0',
            'nb_pompes_arret' => 'nullable|integer|min:0',
            'type_pompage' => 'nullable|string',
            'destination_eaux' => 'nullable|string',
            'impact' => 'nullable|string',
            'annee_mise_service' => 'nullable|integer|between:1901,2155',
            'annee_transfert_ona' => 'nullable|integer|between:1901,2155',
            'etat' => 'nullable|string',
            'pumps' => 'nullable|array',
            'pumps.*.reference' => 'nullable|string',
            'pumps.*.power_kw' => 'nullable|numeric|min:0',
            'pumps.*.flow_rate_m3h' => 'nullable|numeric|min:0',
            'pumps.*.hmt_m' => 'nullable|numeric|min:0',
        ];
    }

    public function messages()
    {
        return [
            'number_of_pumps.min' => 'Une station doit avoir au moins une pompe.',
            'pumps.min' => 'Vous devez configurer au moins une pompe.',
        ];
    }
}
