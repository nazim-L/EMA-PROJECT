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
            'annee_mise_service' => 'nullable|integer|between:1901,2155',
            'annee_transfert_ona' => 'nullable|integer|between:1901,2155',
            'etat' => 'nullable|string',
            'number_of_pumps' => 'nullable|integer|min:0',
            'nb_pompes_marche' => 'nullable|integer|min:0',
            'nb_pompes_arret' => 'nullable|integer|min:0',
            'pumps' => 'nullable|array',
            'pumps.*.reference' => 'nullable|string',
            'pumps.*.power_kw' => 'nullable|numeric|min:0',
            'pumps.*.flow_rate_m3h' => 'nullable|numeric|min:0',
            'pumps.*.hmt_m' => 'nullable|numeric|min:0',
        ]);

        $this->service->updateSr($sr, $validated);

        return $this->success($sr->fresh(), 'Station mise à jour');
    }

    /**
     * Delete SR.
     */
    public function destroy($id)
    {
        $sr = Sr::findOrFail($id);
        $user = Auth::user();

        // 1. Strict Ownership & Role Check
        \Illuminate\Support\Facades\Log::info("SR Deletion Attempt", [
            'user_id' => $user->id,
            'user_centre_sr_id' => $user->centre_sr_id,
            'user_role' => $user->role->slug ?? 'NONE',
            'sr_id' => $sr->id,
            'sr_centre_sr_id' => $sr->centre_sr_id,
            'match' => (int)$user->centre_sr_id === (int)$sr->centre_sr_id,
            'has_role' => $user->hasRole('centre_sr_admin')
        ]);

        if ((int)$user->centre_sr_id !== (int)$sr->centre_sr_id || !$user->hasRole('centre_sr_admin')) {
            return $this->error('Accès refusé: Vous n\'avez pas les droits pour supprimer cette station.', [], 403);
        }

        try {
            // 2. Cascade delete related L1 data
            $sr->exploitations()->delete();
            $sr->costs()->delete();
            $sr->shutdowns()->delete();

            // 3. Cleanup L2 Metadata (Source tracking)
            \App\Models\Unite\U2SrStatique::where('source_id', $sr->id)
                ->where('source_table', 'srs') // Standard table name for SR Level 1
                ->delete();

            // 4. Cascade delete pumps manually if not managed at DB level
            $sr->pumps()->delete();

            // 5. Final Delete
            $sr->delete();

            return $this->success(null, 'Station et équipements associés supprimés avec succès');
        } catch (\Exception $e) {
            return $this->error('Erreur lors de la suppression: ' . $e->getMessage(), [], 500);
        }
    }
}
