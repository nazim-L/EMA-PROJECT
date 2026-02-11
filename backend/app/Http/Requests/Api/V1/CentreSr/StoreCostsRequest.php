<?php

namespace App\Http\Requests\Api\V1\CentreSr;

use Illuminate\Foundation\Http\FormRequest;

class StoreCostsRequest extends FormRequest
{
    public function authorize()
    {
        return true;
    }

    public function rules()
    {
        return [
            'data' => 'required|array',
            'data.*.sr_id' => 'required|exists:srs,id',
            'data.*.month' => 'required|integer|between:1,12',
            'data.*.year' => 'required|integer|min:2020|max:' . (date('Y') + 1),
            'data.*.cost_energy_da' => 'nullable|numeric|min:0',
            
            // Maintenance details
            'data.*.cost_spare_parts_da' => 'nullable|numeric|min:0',
            'data.*.cost_small_equipment_da' => 'nullable|numeric|min:0',
            'data.*.cost_tools_equipment_da' => 'nullable|numeric|min:0',
            'data.*.cost_external_repairs_da' => 'nullable|numeric|min:0',
            
            // Others details
            'data.*.cost_fuel_lubricants_da' => 'nullable|numeric|min:0',
            'data.*.cost_epi_da' => 'nullable|numeric|min:0',
            'data.*.cost_hardware_tools_da' => 'nullable|numeric|min:0',
            
            // Totals (Optional as they can be calculated)
            'data.*.cost_maintenance_da' => 'nullable|numeric|min:0',
            'data.*.cost_other_da' => 'nullable|numeric|min:0',
        ];
    }
}
