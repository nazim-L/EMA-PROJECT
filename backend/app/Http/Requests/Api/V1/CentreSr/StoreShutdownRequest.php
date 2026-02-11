<?php

namespace App\Http\Requests\Api\V1\CentreSr;

use Illuminate\Foundation\Http\FormRequest;

class StoreShutdownRequest extends FormRequest
{
    public function authorize()
    {
        return true;
    }

    public function rules()
    {
        return [
            'sr_id' => 'required|exists:srs,id',
            'start_date' => 'required|date|before_or_equal:now',
            'reason' => 'required|string|max:1000',
            'impact' => 'nullable|string',
            'actions_taken' => 'nullable|string',
            'estimated_restart_date' => 'nullable|date|after:start_date',
        ];
    }
}
