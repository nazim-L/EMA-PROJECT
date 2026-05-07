<?php

namespace App\Http\Controllers\Api\V1\Unite;

use App\Http\Controllers\Controller;
use App\Models\Unite\U2CoutsEffectifs;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use App\Http\Traits\ApiResponse;

class EffectifController extends Controller
{
    use ApiResponse;
    /**
     * Retrieve effectifs (staff) data for a specific period
     * @param Request $request Filter for month and year
     * @return \Illuminate\Http\JsonResponse List of staff by type (permanent, DAIP, CTA) and category
     */
    public function index(Request $request)
    {
        $unite = $request->user()->unite;
        if (!$unite) {
            return $this->error('Unité non trouvée pour cet utilisateur.', [], 404);
        }

        $month = $request->query('month', date('n'));
        $year = $request->query('year', date('Y'));

        // We expect 3 types: permanent, daip, cta
        $types = ['permanent', 'daip', 'cta'];
        
        $existingData = U2CoutsEffectifs::where('unite_id', $unite->id)
            ->where('month', $month)
            ->where('year', $year)
            ->get()
            ->keyBy('type');

        $formData = [];

        foreach ($types as $type) {
            $record = $existingData->get($type);
            
            $formData[] = [
                'type' => $type,
                'label' => $this->getLabelForType($type),
                
                // Siège
                'siege_cadre' => $record ? $record->siege_cadre : 0,
                'siege_maitrise' => $record ? $record->siege_maitrise : 0,
                'siege_execution' => $record ? $record->siege_execution : 0,
                
                // STEP
                'step_cadre' => $record ? $record->step_cadre : 0,
                'step_maitrise' => $record ? $record->step_maitrise : 0,
                'step_execution' => $record ? $record->step_execution : 0,
                
                // Centres
                'centres_cadre' => $record ? $record->centres_cadre : 0,
                'centres_maitrise' => $record ? $record->centres_maitrise : 0,
                'centres_execution' => $record ? $record->centres_execution : 0,
                
                // SR
                'sr_cadre' => $record ? $record->sr_cadre : 0,
                'sr_maitrise' => $record ? $record->sr_maitrise : 0,
                'sr_execution' => $record ? $record->sr_execution : 0,
                
                'total_row' => $record ? $record->total_row : 0,
            ];
        }

        return $this->success([
            'data' => $formData,
            'unite_name' => $unite->nom,
            'period' => ['month' => (int)$month, 'year' => (int)$year]
        ]);
    }

    /**
     * Store or update effectifs records for multiple types (Permanent, DAIP, CTA)
     * @param Request $request Form data with staff counts for various categories
     * @return \Illuminate\Http\JsonResponse
     */
    public function store(Request $request)
    {
        $uniteId = $request->user()->unite_id;
        if (!$uniteId) {
            return $this->error('ID d\'unité introuvable pour cet utilisateur.', [], 404);
        }

        $validated = $request->validate([
            'month' => 'required|integer|between:1,12',
            'year' => 'required|integer',
            'effectifs' => 'required|array',
            'effectifs.*.type' => 'required|string|in:permanent,daip,cta',
            'effectifs.*.siege_cadre' => 'nullable|integer|min:0',
            'effectifs.*.siege_maitrise' => 'nullable|integer|min:0',
            'effectifs.*.siege_execution' => 'nullable|integer|min:0',
            
            'effectifs.*.step_cadre' => 'nullable|integer|min:0',
            'effectifs.*.step_maitrise' => 'nullable|integer|min:0',
            'effectifs.*.step_execution' => 'nullable|integer|min:0',
            
            'effectifs.*.centres_cadre' => 'nullable|integer|min:0',
            'effectifs.*.centres_maitrise' => 'nullable|integer|min:0',
            'effectifs.*.centres_execution' => 'nullable|integer|min:0',
            
            'effectifs.*.sr_cadre' => 'nullable|integer|min:0',
            'effectifs.*.sr_maitrise' => 'nullable|integer|min:0',
            'effectifs.*.sr_execution' => 'nullable|integer|min:0',
        ]);

        $month = $validated['month'];
        $year = $validated['year'];

        try {
            DB::beginTransaction();

            foreach ($validated['effectifs'] as $data) {
                U2CoutsEffectifs::updateOrCreate(
                    [
                        'unite_id' => $uniteId,
                        'month' => $month,
                        'year' => $year,
                        'type' => $data['type']
                    ],
                    [
                        'siege_cadre' => $data['siege_cadre'] ?? 0,
                        'siege_maitrise' => $data['siege_maitrise'] ?? 0,
                        'siege_execution' => $data['siege_execution'] ?? 0,
                        
                        'step_cadre' => $data['step_cadre'] ?? 0,
                        'step_maitrise' => $data['step_maitrise'] ?? 0,
                        'step_execution' => $data['step_execution'] ?? 0,
                        
                        'centres_cadre' => $data['centres_cadre'] ?? 0,
                        'centres_maitrise' => $data['centres_maitrise'] ?? 0,
                        'centres_execution' => $data['centres_execution'] ?? 0,
                        
                        'sr_cadre' => $data['sr_cadre'] ?? 0,
                        'sr_maitrise' => $data['sr_maitrise'] ?? 0,
                        'sr_execution' => $data['sr_execution'] ?? 0,
                        
                        'status' => 'submitted'
                    ]
                );
            }

            DB::commit();
            return $this->success(null, 'Effectifs enregistrés avec succès.');

        } catch (\Exception $e) {
            DB::rollBack();
            \Illuminate\Support\Facades\Log::error("EFFECTIFS STORE ERROR: " . $e->getMessage(), ['exception' => $e]);
            return $this->error('Erreur lors de l’enregistrement: ' . $e->getMessage(), [], 500);
        }
    }

    /**
     * Get the human-readable label for a staff type
     * @param string $type The slug of the staff type
     * @return string
     */
    private function getLabelForType($type)
    {
        switch ($type) {
            case 'permanent': return 'Effectifs';
            case 'daip': return 'DAIP';
            case 'cta': return 'CTA';
            default: return $type;
        }
    }
}
