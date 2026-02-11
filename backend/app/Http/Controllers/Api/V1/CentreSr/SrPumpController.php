<?php

namespace App\Http\Controllers\Api\V1\CentreSr;

use App\Http\Controllers\Controller;
use App\Http\Traits\ApiResponse;
use App\Models\Sr;
use App\Models\SrPump;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class SrPumpController extends Controller
{
    use ApiResponse;

    /**
     * Add a new pump to an SR.
     */
    public function store(Request $request, $sr_id)
    {
        $sr = Sr::findOrFail($sr_id);

        if (Auth::user()->cannot('update', $sr)) {
            return $this->error('Accès refusé', [], 403);
        }

        $validated = $request->validate([
            'reference' => 'nullable|string',
            'power_kw' => 'required|numeric',
            'flow_rate_m3h' => 'required|numeric',
            'is_active' => 'boolean'
        ]);

        $pump = $sr->pumps()->create($validated);

        return $this->success($pump, 'Pompe ajoutée avec succès', 201);
    }

    /**
     * Update an existing pump.
     */
    public function update(Request $request, $id)
    {
        $pump = SrPump::findOrFail($id);
        $sr = $pump->sr;

        if (Auth::user()->cannot('update', $sr)) {
            return $this->error('Accès refusé', [], 403);
        }

        $validated = $request->validate([
            'reference' => 'nullable|string',
            'power_kw' => 'sometimes|numeric',
            'flow_rate_m3h' => 'sometimes|numeric',
            'is_active' => 'boolean'
        ]);

        $pump->update($validated);

        return $this->success($pump, 'Pompe mise à jour');
    }

    /**
     * Delete a pump.
     */
    public function destroy($id)
    {
        $pump = SrPump::findOrFail($id);
        $sr = $pump->sr;

        if (Auth::user()->cannot('update', $sr)) {
            return $this->error('Accès refusé', [], 403);
        }

        $pump->delete();

        return $this->success(null, 'Pompe supprimée');
    }
}
