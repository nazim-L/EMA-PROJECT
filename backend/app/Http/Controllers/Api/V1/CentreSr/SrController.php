<?php

namespace App\Http\Controllers\Api\V1\CentreSr;

use App\Http\Controllers\Controller;
use App\Http\Traits\ApiResponse;
use App\Models\Sr;
use App\Services\CentreSr\SrInfrastructureService;
use App\Http\Requests\Api\V1\CentreSr\StoreSrRequest;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class SrController extends Controller
{
    use ApiResponse;

    protected $service;

    public function __construct(SrInfrastructureService $service)
    {
        $this->service = $service;
        // In Laravel 9+, controller middleware or policy check can be done here or in methods
        // $this->authorizeResource(Sr::class, 'sr'); // Requires defining resource methods exactly
    }

    /**
     * List all SRs for the authenticated user's Centre SR.
     */
    public function index()
    {
        $user = Auth::user();
        if (!$user->centre_sr_id) {
            return $this->error('Utilisateur non rattaché à un Centre SR', [], 403);
        }

        $srs = Sr::where('centre_sr_id', $user->centre_sr_id)
            ->with(['pumps'])
            ->get();

        return $this->success($srs);
    }

    /**
     * Create a new SR.
     */
    public function store(StoreSrRequest $request)
    {
        $user = Auth::user();
        if (!$user->centre_sr_id) {
            return $this->error('Utilisateur non rattaché à un Centre SR', [], 403);
        }

        try {
            $sr = $this->service->createSr($user->centre_sr_id, $request->validated());
            return $this->success($sr, 'Station de relevage créée avec succès', 201);
        } catch (\Exception $e) {
            return $this->error('Erreur lors de la création: ' . $e->getMessage(), [], 500);
        }
    }

    /**
     * Show SR details.
     */
    public function show($id)
    {
        $sr = Sr::with(['pumps', 'centreSr'])->findOrFail($id);
        
        // Manual authorization check using Policy
        if (Auth::user()->cannot('view', $sr)) {
            return $this->error('Accès refusé', [], 403);
        }

        return $this->success($sr);
    }

    /**
     * Update SR.
     */
    public function update(Request $request, $id)
    {
        $sr = Sr::findOrFail($id);
        
        if (Auth::user()->cannot('update', $sr)) {
            return $this->error('Accès refusé', [], 403);
        }

        // We use a simplified update here, reusing store request rules partially could be better
        // For now, let's allow partial updates via basic validation or new Request if strictly needed.
        // Assuming basics:
        $validated = $request->validate([
            'name' => 'sometimes|string',
            'commune' => 'sometimes|string',
            'location' => 'nullable|string',
            'capacity_nominal_m3h' => 'nullable|numeric',
            'type_pompage' => 'nullable|string',
            'destination_eaux' => 'nullable|string',
            'impact' => 'nullable|string',
            'annee_mise_service' => 'nullable|integer',
            'annee_transfert_ona' => 'nullable|integer',
            'etat' => 'nullable|string',
        ]);

        $sr->update($validated);

        return $this->success($sr->fresh(), 'Station mise à jour');
    }

    /**
     * Delete SR.
     */
    public function destroy($id)
    {
        $sr = Sr::findOrFail($id);

        if (Auth::user()->cannot('delete', $sr)) {
            return $this->error('Suppression impossible (Données existantes ou accès refusé)', [], 403);
        }

        $sr->delete();
        return $this->success(null, 'Station supprimée');
    }
}
