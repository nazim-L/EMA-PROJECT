<?php

namespace App\Http\Controllers\Api\V1\Centre;

use App\Http\Controllers\Controller;
use App\Http\Traits\ApiResponse;
use App\Models\PointNoir;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class PointNoirController extends Controller
{
    use ApiResponse;

    public function index(Request $request)
    {
        $query = PointNoir::where('centre_id', Auth::user()->centre_id);
        
        if ($request->has('commune_id')) {
            $query->where('commune_id', $request->commune_id);
        }

        $points = $query->get();
        return $this->success($points);
    }

    public function show($id)
    {
        $point = PointNoir::findOrFail($id);
        $this->authorize('view', $point);
        return $this->success($point);
    }

    public function store(Request $request)
    {
        $params = $request->validate([
            'commune_id' => 'required|exists:communes,id',
            'latitude' => 'required|numeric',
            'longitude' => 'required|numeric',
            'nature' => 'required|string|max:255',
            'date_debut' => 'nullable|date',
            'frequence' => 'nullable|string|max:255',
            'impact' => 'nullable|string|max:255',
            'action_entreprise' => 'nullable|string',
            'estimation_cout_ht' => 'nullable|numeric|min:0',
        ]);

        // Security: Ensure commune belongs to this centre
        $belongs = \App\Models\Commune::where('id', $params['commune_id'])
            ->where('centre_id', Auth::user()->centre_id)
            ->exists();
            
        if (!$belongs) return $this->error('Invalid commune for this centre', [], 403);

        $point = PointNoir::create(array_merge($params, ['centre_id' => Auth::user()->centre_id]));
        
        // Trigger consolidation to Unité (Level 2)
        event(new \App\Events\RecordSubmitted($point, 'centre'));

        return $this->success($point, 'Point Noir created', 201);
    }

    public function update(Request $request, $id)
    {
        $point = PointNoir::findOrFail($id);
        $this->authorize('update', $point);

        $params = $request->validate([
            'latitude' => 'numeric',
            'longitude' => 'numeric',
            'nature' => 'string|max:255',
            'date_debut' => 'nullable|date',
            'frequence' => 'nullable|string|max:255',
            'impact' => 'nullable|string|max:255',
            'action_entreprise' => 'nullable|string',
            'estimation_cout_ht' => 'nullable|numeric|min:0',
        ]);

        $point->update($params);
        return $this->success($point, 'Point Noir updated');
    }

    public function destroy($id)
    {
        $point = PointNoir::findOrFail($id);
        $this->authorize('delete', $point);
        $point->delete();
        return $this->success(null, 'Point Noir deleted');
    }
}
