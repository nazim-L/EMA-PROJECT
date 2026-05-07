<?php

namespace App\Http\Controllers\Api\V1\Unite;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Unite\U2CoutsFraisSr;
use Illuminate\Support\Facades\DB;
use App\Http\Traits\ApiResponse;

class FraisSrController extends Controller
{
    use ApiResponse;

    /**
     * Fetch all SRs (Lifting Stations) and their associated operating costs for a period
     * @param Request $request Filter for month and year
     * @return \Illuminate\Http\JsonResponse List of costs per SR
     */
    public function index(Request $request)
    {
        $unite = $request->user()->unite;
        if (!$unite) {
            return $this->error('Unité non trouvée.', [], 404);
        }

        $month = (int)$request->query('month', date('n'));
        $year = (int)$request->query('year', date('Y'));

        // Get all SR names registered for this Unité
        $historicalSrNames = DB::table('u2_couts_frais_sr')
            ->where('unite_id', $unite->id)
            ->distinct()
            ->pluck('sr_name')
            ->toArray();

        // Also check if any new SRs were added in static data
        $staticSrNames = DB::table('u2_sr_statique')
            ->where('unite_id', $unite->id)
            ->distinct()
            ->pluck('nom_sr')
            ->toArray();

        $allSrNames = array_unique(array_merge($historicalSrNames, $staticSrNames));

        // Fetch existing cost entries for this specific period
        $existingCosts = U2CoutsFraisSr::where('unite_id', $unite->id)
            ->where('month', $month)
            ->where('year', $year)
            ->get()
            ->keyBy('sr_name');

        $data = [];
        foreach ($allSrNames as $name) {
            $cost = $existingCosts->get($name);
            $data[] = [
                'sr_name' => $name,
                'frais_personnel_cadre' => $cost ? (float)$cost->frais_personnel_cadre : 0,
                'frais_personnel_maitrise' => $cost ? (float)$cost->frais_personnel_maitrise : 0,
                'frais_personnel_execution' => $cost ? (float)$cost->frais_personnel_execution : 0,
                'frais_energie' => $cost ? (float)$cost->frais_energie : 0,
                'achats_pdr' => $cost ? (float)$cost->achats_pdr : 0,
                'achats_petit_equipement' => $cost ? (float)$cost->achats_petit_equipement : 0,
                'achats_materiels_outillages' => $cost ? (float)$cost->achats_materiels_outillages : 0,
                'prestations_exterieures' => $cost ? (float)$cost->prestations_exterieures : 0,
                'carburants_lubrifiants' => $cost ? (float)$cost->carburants_lubrifiants : 0,
                'epi' => $cost ? (float)$cost->epi : 0,
                'quincaillerie' => $cost ? (float)$cost->quincaillerie : 0,
                'total_general_da' => $cost ? (float)$cost->total_general_da : 0,
            ];
        }

        return $this->success([
            'data' => $data,
            'period' => ['month' => $month, 'year' => $year]
        ]);
    }

    /**
     * Bulk store or update operating costs for multiple lifting stations
     * @param Request $request Array of cost data (personnel, energy, maintenance, etc.)
     * @return \Illuminate\Http\JsonResponse
     */
    public function store(Request $request)
    {
        $unite = $request->user()->unite;
        if (!$unite) {
            return $this->error('Unité non trouvée.', [], 404);
        }

        $validator = \Illuminate\Support\Facades\Validator::make($request->all(), [
            'month' => 'required|integer|between:1,12',
            'year' => 'required|integer|digits:4',
            'frais' => 'required|array',
            'frais.*.sr_name' => 'required|string',
            'frais.*.frais_personnel_cadre' => 'nullable|numeric|min:0',
            'frais.*.frais_personnel_maitrise' => 'nullable|numeric|min:0',
            'frais.*.frais_personnel_execution' => 'nullable|numeric|min:0',
            'frais.*.frais_energie' => 'nullable|numeric|min:0',
            'frais.*.achats_pdr' => 'nullable|numeric|min:0',
            'frais.*.achats_petit_equipement' => 'nullable|numeric|min:0',
            'frais.*.achats_materiels_outillages' => 'nullable|numeric|min:0',
            'frais.*.prestations_exterieures' => 'nullable|numeric|min:0',
            'frais.*.carburants_lubrifiants' => 'nullable|numeric|min:0',
            'frais.*.epi' => 'nullable|numeric|min:0',
            'frais.*.quincaillerie' => 'nullable|numeric|min:0',
        ]);

        if ($validator->fails()) {
            \Illuminate\Support\Facades\Log::error('Validation Failed for FraisSr:', [
                'errors' => $validator->errors()->toArray(),
                'payload' => $request->all()
            ]);
            return $this->error('Erreur de validation', $validator->errors()->toArray(), 422);
        }

        $validated = $validator->validated();

        $month = $validated['month'];
        $year = $validated['year'];

        DB::beginTransaction();
        try {
            foreach ($validated['frais'] as $item) {
                // Calculate total_general_da on backend too for safety
                $total = (float)($item['frais_personnel_cadre'] ?? 0) +
                         (float)($item['frais_personnel_maitrise'] ?? 0) +
                         (float)($item['frais_personnel_execution'] ?? 0) +
                         (float)($item['frais_energie'] ?? 0) +
                         (float)($item['achats_pdr'] ?? 0) +
                         (float)($item['achats_petit_equipement'] ?? 0) +
                         (float)($item['achats_materiels_outillages'] ?? 0) +
                         (float)($item['prestations_exterieures'] ?? 0) +
                         (float)($item['carburants_lubrifiants'] ?? 0) +
                         (float)($item['epi'] ?? 0) +
                         (float)($item['quincaillerie'] ?? 0);

                U2CoutsFraisSr::updateOrCreate(
                    [
                        'unite_id' => $unite->id,
                        'month' => $month,
                        'year' => $year,
                        'sr_name' => $item['sr_name'],
                    ],
                    array_merge($item, [
                        'total_general_da' => $total,
                        'status' => 'draft'
                    ])
                );
            }

            DB::commit();
            return $this->success(null, 'Frais SR enregistrés avec succès.');
        } catch (\Exception $e) {
            DB::rollBack();
            return $this->error('Erreur lors de l\'enregistrement : ' . $e->getMessage(), [], 500);
        }
    }
}
