<?php

namespace App\Http\Controllers\Api\V1\Centre;

use App\Http\Controllers\Controller;
use App\Http\Traits\ApiResponse;
use App\Models\CentreCommuneStatics;
use App\Models\Commune;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class CentreStaticsController extends Controller
{
    use ApiResponse;

    public function show($communeId)
    {
        $commune = Commune::findOrFail($communeId);
        $this->authorize('view', $commune->centre); // Ensure Centre access

        $statics = CentreCommuneStatics::where('centre_id', Auth::user()->centre_id)
            ->where('commune_id', $communeId)
            ->first();

        if (!$statics) {
            return $this->success(null);
        }

        return $this->success($statics);
    }

    public function upsert(Request $request, $communeId)
    {
        $commune = Commune::findOrFail($communeId);
        $this->authorize('operate', $commune->centre);

        $params = $request->validate([
            'secteur_assainissement' => 'nullable|string',
            'population_raccordee' => 'integer|min:0',
            'population_totale' => 'integer|min:0',
            'nombre_abonnes' => 'integer|min:0',
            'lineaire_gere_km' => 'numeric|min:0',
            // Add other fields as per schema
        ]);

        $statics = CentreCommuneStatics::updateOrCreate(
            ['centre_id' => Auth::user()->centre_id, 'commune_id' => $communeId],
            $params
        );

        return $this->success($statics, 'Statics updated successfully');
    }
}
