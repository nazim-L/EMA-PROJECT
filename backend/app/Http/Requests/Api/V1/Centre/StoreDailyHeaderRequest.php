<?php

namespace App\Http\Requests\Api\V1\Centre;

use Illuminate\Foundation\Http\FormRequest;

class StoreDailyHeaderRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true; // Policy applied in Controller
    }

    public function rules(): array
    {
        return [
            'date' => 'required|date|before_or_equal:today',
        ];
    }
}
