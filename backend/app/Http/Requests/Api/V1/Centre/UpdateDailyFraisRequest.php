<?php

namespace App\Http\Requests\Api\V1\Centre;

use Illuminate\Foundation\Http\FormRequest;

class UpdateDailyFraisRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'achats_materiels_materiaux' => 'nullable|numeric|min:0',
            'achats_pdr' => 'nullable|numeric|min:0',
            'achats_outillages' => 'nullable|numeric|min:0',
            'prestations_exterieures' => 'nullable|numeric|min:0',
            'carburants_lubrifiants' => 'nullable|numeric|min:0',
            'epi' => 'nullable|numeric|min:0',
            'location_sous_traitance' => 'nullable|numeric|min:0',
            'quincaillerie' => 'nullable|numeric|min:0',
        ];
    }
}
