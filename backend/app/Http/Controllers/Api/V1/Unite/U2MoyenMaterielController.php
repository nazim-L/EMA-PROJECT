<?php

namespace App\Http\Controllers\Api\V1\Unite;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Unite\U2MoyenMateriel;
use Illuminate\Support\Facades\DB;
use App\Http\Traits\ApiResponse;

class U2MoyenMaterielController extends Controller
{
    use ApiResponse;

    protected $defaultMoyens = [
        'Hydrocureuse',
        'Hydrocureuse tractable',
        'Mini Hydrocureuse sur châssis',
        'Vidangeus',
        'Poste à soudure',
        'Motopompe',
        'Camion à benne',
        'Camion double cabine',
        'Camion-citerne',
        'Camion à Plateau',
        'Treuil',
        'Rétro-chargeur',
        'Tracteur',
        'Remorque',
        'Scie à sol',
        'Compresseur',
        'Véhicule Pick up',
        'Détecteur de métaux',
        'Marteau Piqueur électrique',
        'Détecteur de Gaz',
    ];

    /**
     * Retrieve material resources availability for a specific period
     * @param Request $request Filter for month and year
     * @return \Illuminate\Http\JsonResponse List of equipment types with total and breakdown of breakdowns
     */
    public function index(Request $request)
    {
        $unite = $request->user()->unite;
        if (!$unite) {
            return $this->error('Unité non trouvée.', [], 404);
        }

        $month = $request->query('month', date('n'));
        $year = $request->query('year', date('Y'));

        $existingData = U2MoyenMateriel::where('unite_id', $unite->id)
            ->where('month', $month)
            ->where('year', $year)
            ->get()
            ->keyBy('moyen_type');

        $data = [];
        foreach ($this->defaultMoyens as $moyen) {
            $item = $existingData->get($moyen);
            $data[] = [
                'moyen_type' => $moyen,
                'centre_total' => $item ? $item->centre_total : 0,
                'centre_panne' => $item ? $item->centre_panne : 0,
                'step_total' => $item ? $item->step_total : 0,
                'step_panne' => $item ? $item->step_panne : 0,
                'sr_total' => $item ? $item->sr_total : 0,
                'sr_panne' => $item ? $item->sr_panne : 0,
            ];
        }

        return $this->success([
            'data' => $data,
            'period' => [
                'month' => (int)$month,
                'year' => (int)$year,
            ]
        ]);
    }

    /**
     * Store or update material resources data for multiple equipment types
     * @param Request $request Array of equipment stats for Centres, STEPs, and SRs
     * @return \Illuminate\Http\JsonResponse
     */
    public function store(Request $request)
    {
        $unite = $request->user()->unite;
        if (!$unite) {
            return $this->error('Unité non trouvée.', [], 404);
        }

        $validated = $request->validate([
            'month' => 'required|integer|between:1,12',
            'year' => 'required|integer|digits:4',
            'moyens' => 'required|array',
            'moyens.*.moyen_type' => 'required|string',
            'moyens.*.centre_total' => 'nullable|integer|min:0',
            'moyens.*.centre_panne' => 'nullable|integer|min:0',
            'moyens.*.step_total' => 'nullable|integer|min:0',
            'moyens.*.step_panne' => 'nullable|integer|min:0',
            'moyens.*.sr_total' => 'nullable|integer|min:0',
            'moyens.*.sr_panne' => 'nullable|integer|min:0',
        ]);

        $month = $validated['month'];
        $year = $validated['year'];

        DB::beginTransaction();
        try {
            foreach ($validated['moyens'] as $moyenData) {
                U2MoyenMateriel::updateOrCreate(
                    [
                        'unite_id' => $unite->id,
                        'month' => $month,
                        'year' => $year,
                        'moyen_type' => $moyenData['moyen_type'],
                    ],
                    [
                        'centre_total' => $moyenData['centre_total'] ?? 0,
                        'centre_panne' => $moyenData['centre_panne'] ?? 0,
                        'step_total' => $moyenData['step_total'] ?? 0,
                        'step_panne' => $moyenData['step_panne'] ?? 0,
                        'sr_total' => $moyenData['sr_total'] ?? 0,
                        'sr_panne' => $moyenData['sr_panne'] ?? 0,
                    ]
                );
            }

            DB::commit();
            return $this->success(null, 'Moyens matériels enregistrés avec succès.');
        } catch (\Exception $e) {
            DB::rollBack();
            return $this->error('Erreur lors de l\'enregistrement : ' . $e->getMessage(), [], 500);
        }
    }
}
