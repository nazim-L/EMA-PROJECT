<?php

namespace App\Http\Requests\Api\V1\Centre;

use Illuminate\Foundation\Http\FormRequest;

class UpdateDailyTravauxRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'pose_conduites_ml' => 'nullable|numeric|min:0',
            'regards_realises' => 'nullable|integer|min:0',
            'branchements_realises' => 'nullable|integer|min:0',
            'nature_prestation' => 'nullable|string|max:255',
            'organisme' => 'nullable|string|max:255',
            'montant' => 'nullable|numeric|min:0',
        ];
    }
}
