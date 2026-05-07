<?php

namespace App\Http\Controllers\Api\V1\Centre;

use App\Http\Controllers\Controller;
use App\Http\Traits\ApiResponse;
use App\Models\CentreCommuneStatics;
use App\Models\Commune;
use App\Events\RecordSubmitted;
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
            'nombre_regards' => 'integer|min:0',
            'nombre_avaloirs' => 'integer|min:0',
            'nombre_fosses' => 'integer|min:0',
            'nombre_fosses_septiques' => 'integer|min:0',
            'nombre_dvo' => 'integer|min:0',
            'longueur_canalisations_visitable' => 'numeric|min:0',
            'longueur_canalisations_non_visitable' => 'numeric|min:0',
            'lineaire_gere_km' => 'numeric|min:0',
        ]);

        // Server-side calculation of Taux de Raccordement
        if ($params['population_totale'] > 0) {
            $params['taux_raccordement'] = round(($params['population_raccordee'] / $params['population_totale']) * 100, 2);
        } else {
            $params['taux_raccordement'] = 0;
        }

        $statics = CentreCommuneStatics::updateOrCreate(
            ['centre_id' => Auth::user()->centre_id, 'commune_id' => $communeId],
            $params
        );

        // 🚀 Trigger consolidation to Unité (Level 2)
        event(new RecordSubmitted($statics, 'centre'));

        return $this->success($statics, 'Statics updated successfully');
    }
}
