<?php

namespace App\Http\Requests\Api\V1\CentreSr;

use Illuminate\Foundation\Http\FormRequest;

class StoreHighlightsRequest extends FormRequest
{
    public function authorize()
    {
        return true;
    }

    public function rules()
    {
        return [
            'month' => 'required|integer|between:1,12',
            'year' => 'required|integer|min:2020',
            'transferred_srs' => 'nullable|array',
            'declassed_srs' => 'nullable|array',
            'relocated_srs' => 'nullable|array',
            'rehabilitation_data' => 'nullable|array',
            'rehabilitation_data.*.sr_name' => 'required_with:rehabilitation_data',
            'rehabilitation_data.*.organism' => 'required_with:rehabilitation_data',
        ];
    }
}
