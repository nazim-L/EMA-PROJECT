<?php

namespace App\Http\Controllers\Api\V1\Centre;

use App\Http\Controllers\Controller;
use App\Http\Traits\ApiResponse;
use App\Models\Commune;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Str;

class CentreCommuneController extends Controller
{
    use ApiResponse;

    public function index(Request $request)
    {
        $communes = Commune::where('centre_id', Auth::user()->centre_id)->get();
        return $this->success($communes);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'code' => 'nullable|string|max:50|unique:communes,code',
            'population' => 'nullable|integer',
            'surface_area' => 'nullable|numeric',
        ]);

        $commune = new Commune();
        $commune->centre_id = Auth::user()->centre_id;
        $commune->name = $validated['name'];
        // Generate a code if not provided, to satisfy unique constraint if migration wasn't updated to be nullable
        $commune->code = $validated['code'] ?? Str::slug($validated['name']) . '-' . rand(1000, 9999);
        $commune->population = $validated['population'] ?? 0;
        $commune->surface_area = $validated['surface_area'] ?? 0;
        $commune->save();

        return $this->success($commune, 'Commune créée avec succès');
    }

    public function update(Request $request, $id)
    {
        $commune = Commune::where('centre_id', Auth::user()->centre_id)->findOrFail($id);

        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'code' => 'nullable|string|max:50|unique:communes,code,' . $id,
            'population' => 'nullable|integer',
            'surface_area' => 'nullable|numeric',
        ]);

        $commune->name = $validated['name'];
        if (isset($validated['code'])) {
            $commune->code = $validated['code'];
        }
        $commune->population = $validated['population'] ?? $commune->population;
        $commune->surface_area = $validated['surface_area'] ?? $commune->surface_area;
        $commune->save();

        return $this->success($commune, 'Commune mise à jour avec succès');
    }

    public function destroy($id)
    {
        $commune = Commune::where('centre_id', Auth::user()->centre_id)->findOrFail($id);
        
        // Check if has related daily/weekly data before deleting (optional, or let foreign key constraint handle it)
        try {
            $commune->delete();
            return $this->success(null, 'Commune supprimée avec succès');
        } catch (\Exception $e) {
            return $this->error('Impossible de supprimer cette commune car elle possède des données liées.', [], 409);
        }
    }
}
