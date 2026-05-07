<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use App\Models\Unite;
use App\Models\Centre;
use App\Models\Commune;
use App\Models\User;
use App\Models\CentreCommuneDaily;
use Carbon\Carbon;

class U2VisualDemoSeeder extends Seeder
{
    public function run(): void
    {
        $uniteId = Unite::first()?->id ?? 1;
        $userId = User::first()?->id ?? 1;

        // 1. Ensure Centres & Communes exist for Demo
        $centres = Centre::limit(5)->get();
        if ($centres->isEmpty()) {
            Centre::create(['name' => 'Centre Alger Ouest', 'sector' => 'Secteur 1', 'unite_id' => $uniteId]);
            Centre::create(['name' => 'Centre Alger Est', 'sector' => 'Secteur 2', 'unite_id' => $uniteId]);
            Centre::create(['name' => 'Centre Hydra', 'sector' => 'Secteur 3', 'unite_id' => $uniteId]);
            $centres = Centre::limit(5)->get();
        }

        $communes = Commune::limit(10)->get();
        if ($communes->isEmpty()) {
            Commune::create(['name' => 'El Biar', 'centre_id' => $centres->first()->id, 'code' => 'COM_EL_BIAR', 'wilaya_code' => '16']);
            Commune::create(['name' => 'Ben Aknoun', 'centre_id' => $centres->first()->id, 'code' => 'COM_BEN_AKNOUN', 'wilaya_code' => '16']);
            Commune::create(['name' => 'Hydra', 'centre_id' => $centres->last()->id, 'code' => 'COM_HYDRA', 'wilaya_code' => '16']);
            Commune::create(['name' => 'Gue de Constantine', 'centre_id' => $centres->last()->id, 'code' => 'COM_GUE_CONSTANTINE', 'wilaya_code' => '16']);
            $communes = Commune::limit(10)->get();
        }

        $date = Carbon::today()->format('Y-m-d');

        // 2. Clear existing U2 data for clean demo
        DB::table('u2_collecte_daily')->truncate();
        DB::table('u2_collecte_travaux')->truncate();
        DB::table('u2_weekly_preventive')->truncate();
        DB::table('u2_weekly_curative')->truncate();

        // 3. Seed U2CollecteDaily
        foreach ($centres as $index => $centre) {
            $centreCommunes = Commune::where('centre_id', $centre->id)->get();
            if ($centreCommunes->isEmpty()) $centreCommunes = $communes->take(2);

            foreach ($centreCommunes as $commune) {
                // Ensure CCD exists for join
                $ccd = CentreCommuneDaily::firstOrCreate(
                    ['centre_id' => $centre->id, 'commune_id' => $commune->id, 'date' => $date],
                    ['status' => 'validated', 'created_by' => $userId]
                );

                DB::table('u2_collecte_daily')->insert([
                    'unite_id' => $uniteId,
                    'centre_id' => $centre->id,
                    'commune_id' => $commune->id,
                    'source_level' => 'centre',
                    'source_table' => 'centre_commune_daily',
                    'source_id' => $ccd->id,
                    'date_reference' => $date,
                    'nb_reclamations_total' => rand(5, 25),
                    'nb_reclamations_traitees' => rand(2, 15),
                    'nb_reclamations_non_traitees' => rand(0, 10),
                    'nature_reclamations' => 'Obstruction majeure / Débordement',
                    'nb_obstructions' => rand(1, 10),
                    'nb_debordements' => rand(1, 5),
                    'nb_interventions_preventives' => rand(10, 30),
                    'nb_interventions_curatives' => rand(5, 15),
                    'volume_collecte_m3' => rand(100, 500),
                    'dechets_evacues_m3' => rand(10, 50),
                    'lineaire_reseau_cure_ml' => rand(1000, 5000),
                    'lineaire_gere_km' => rand(50, 150),
                    'taux_curage' => rand(20, 95),
                    'dechets_preventives_m3' => rand(5, 25),
                    'dechets_curatives_m3' => rand(5, 25),
                    'status' => $index === 0 ? 'signed' : ($index === 1 ? 'validated' : 'submitted'),
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);
            }
        }

        // 4. Seed U2CollecteTravaux
        foreach ($communes->take(5) as $commune) {
            DB::table('u2_collecte_travaux')->insert([
                'unite_id' => $uniteId,
                'centre_id' => $commune->centre_id,
                'commune_id' => $commune->id,
                'source_level' => 'centre',
                'source_table' => 'communes',
                'source_id' => $commune->id,
                'date_reference' => $date,
                'pose_conduites_ml' => rand(50, 200),
                'regards_realises' => rand(1, 10),
                'branchements_realises' => rand(5, 20),
                'nature_prestation' => json_encode(['Reparation conduite', 'Curage mecanique']),
                'organisme' => 'SNA ETANCHE',
                'montant_ht' => rand(50000, 250000),
                'status' => 'submitted',
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }

        // 5. Seed U2Weekly (Preventive)
        foreach ($centres->take(3) as $centre) {
            DB::table('u2_weekly_preventive')->insert([
                'unite_id' => $uniteId,
                'centre_id' => $centre->id,
                'commune_id' => null,
                'source_level' => 'centre',
                'source_table' => 'centres',
                'source_id' => $centre->id,
                'week_number' => Carbon::today()->weekOfYear,
                'year' => 2024,
                'wilaya_code' => '16',
                'wilaya_name' => 'Alger',
                'nb_communes' => rand(3, 8),
                'lineaire_cure_ml' => rand(10000, 30000),
                'nb_regards_cures' => rand(50, 150),
                'nb_avaloirs_cures' => rand(20, 80),
                'caniveaux_cures_ml' => rand(500, 2000),
                'dechets_evacues_m3' => rand(50, 200),
                'epuisement_eaux_m3' => rand(100, 500),
                'nb_agents' => rand(15, 40),
                'nb_cadres' => rand(2, 5),
                'moyens_materiels' => json_encode(['Hydrocureur', 'Camion Benne', 'Pompe']),
                'status' => 'submitted',
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }
 
        // 5.1 Seed U2Weekly (Curative)
        foreach ($centres->take(3) as $centre) {
            DB::table('u2_weekly_curative')->insert([
                'unite_id' => $uniteId,
                'centre_id' => $centre->id,
                'commune_id' => null,
                'source_level' => 'centre',
                'source_table' => 'centres',
                'source_id' => $centre->id,
                'week_number' => Carbon::today()->weekOfYear,
                'year' => 2024,
                'wilaya_code' => '16',
                'wilaya_name' => 'Alger',
                'nb_communes' => rand(3, 8),
                'nature_incident' => 'Obstruction canalisation / Débordement important',
                'mesures_prises' => 'Curage curatif / Epuisement des eaux',
                'dechets_evacues_m3' => rand(20, 100),
                'epuisement_eaux_m3' => rand(50, 300),
                'nb_agents' => rand(10, 25),
                'nb_cadres' => rand(1, 3),
                'moyens_materiels' => json_encode(['Hydrocureur', 'Pompe de relevage']),
                'status' => 'submitted',
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }

        // 5.2 Seed U2PointsNoirs
        $pointsNoirsData = [
            [
                'commune' => 'El Biar',
                'agglomeration' => 'Place Kennedy',
                'adresse' => 'Rue Ali Khodja',
                'lat' => 36.7686,
                'lng' => 3.0294,
                'nature' => 'Débordement chronique / Réseau sous-dimensionné',
                'impact' => 'Inondation chaussée / Gêne riverains'
            ],
            [
                'commune' => 'Hydra',
                'agglomeration' => 'Val d\'Hydra',
                'adresse' => 'Près de l\'ambassade',
                'lat' => 36.7538,
                'lng' => 3.0361,
                'nature' => 'Obstruction par graisses / Restaurants',
                'impact' => 'Odeurs nauséabondes / Risque sanitaire'
            ],
            [
                'commune' => 'Ben Aknoun',
                'agglomeration' => 'Cité 11 Décembre',
                'adresse' => 'Boulevard du 1er Novembre',
                'lat' => 36.7612,
                'lng' => 3.0034,
                'nature' => 'Effondrement collecteur principal',
                'impact' => 'Interruption service / Danger structurel'
            ]
        ];

        foreach ($pointsNoirsData as $p) {
            $communeRow = Commune::where('name', $p['commune'])->first();
            DB::table('u2_points_noirs')->insert([
                'unite_id' => $uniteId,
                'centre_id' => $communeRow ? $communeRow->centre_id : null,
                'commune_id' => $communeRow ? $communeRow->id : null,
                'source_level' => 'centre',
                'source_table' => 'point_noirs',
                'source_id' => rand(1, 100),
                'commune' => $p['commune'],
                'agglomeration' => $p['agglomeration'],
                'adresse' => $p['adresse'],
                'latitude' => $p['lat'],
                'longitude' => $p['lng'],
                'nb_points_noirs' => rand(1, 3),
                'nature' => $p['nature'],
                'date_debut' => Carbon::now()->subMonths(rand(1, 12)),
                'frequence' => 'Hebdomadaire lors des pluies',
                'impact' => $p['impact'],
                'action_entreprise' => 'Curage hydrodynamique fréquent',
                'action_a_entreprendre' => 'Renouvellement 200ml de conduite DN 400',
                'estimation_cout_ht' => rand(500000, 2000000),
                'status' => rand(0, 1) ? 'submitted' : 'validated',
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }

        // 6. Seed U2CollecteStatique
        foreach ($communes as $commune) {
            // First ensure a record exists in centre_commune_statics for the join (Idempotent)
            $staticData = [
                'centre_id' => $commune->centre_id,
                'commune_id' => $commune->id,
                'secteur_assainissement' => 'Secteur ' . rand(1, 5),
                'population_raccordee' => rand(10000, 50000),
                'nombre_abonnes' => rand(2000, 10000),
                'nombre_regards' => rand(500, 2000),
                'nombre_avaloirs' => rand(100, 500),
                'nombre_fosses' => rand(10, 50),
                'nombre_fosses_septiques' => rand(5, 20),
                'nombre_dvo' => rand(2, 10),
                'longueur_canalisations_visitable' => rand(1000, 5000),
                'longueur_canalisations_non_visitable' => rand(5000, 20000),
                'lineaire_gere_km' => rand(50, 150),
                'updated_at' => now(),
            ];

            // Use updateOrInsert and then fetch ID
            DB::table('centre_commune_statics')->updateOrInsert(
                ['centre_id' => $commune->centre_id, 'commune_id' => $commune->id],
                array_merge($staticData, ['created_at' => now()])
            );

            $ccsId = DB::table('centre_commune_statics')
                ->where('centre_id', $commune->centre_id)
                ->where('commune_id', $commune->id)
                ->value('id');

            DB::table('u2_collecte_statique')->insert([
                'unite_id' => $uniteId,
                'centre_id' => $commune->centre_id,
                'commune_id' => $commune->id,
                'source_level' => 'centre',
                'source_table' => 'centre_commune_statics',
                'source_id' => $ccsId,
                'month' => Carbon::now()->month,
                'year' => Carbon::now()->year,
                'population_raccordee' => $staticData['population_raccordee'],
                'population_totale' => $staticData['population_raccordee'] + rand(1000, 5000),
                'taux_raccordement' => rand(70, 95),
                'nombre_abonnes' => $staticData['nombre_abonnes'],
                'nombre_regards' => $staticData['nombre_regards'],
                'nombre_avaloirs' => $staticData['nombre_avaloirs'],
                'nombre_fosses' => $staticData['nombre_fosses'],
                'nombre_fosses_septiques' => $staticData['nombre_fosses_septiques'],
                'nombre_dvo' => $staticData['nombre_dvo'],
                'longueur_canalisations_visitable' => $staticData['longueur_canalisations_visitable'],
                'longueur_canalisations_non_visitable' => $staticData['longueur_canalisations_non_visitable'],
                'lineaire_gere_km' => $staticData['lineaire_gere_km'],
                'status' => rand(0, 1) ? 'signed' : 'submitted',
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }

        // 7. Seed SR Module (Statique, Exploitation, Arrets, Diagnostics)
        DB::statement('SET FOREIGN_KEY_CHECKS=0;');
        DB::table('u2_sr_statique')->truncate();
        DB::table('u2_sr_exploitation')->truncate();
        DB::table('u2_sr_arrets')->truncate();
        DB::table('u2_sr_diagnostics')->truncate();
        DB::table('u2_maintenance_bilan')->truncate();
        DB::statement('SET FOREIGN_KEY_CHECKS=1;');

        $srNames = ['SR El Biar', 'SR Ben Aknoun', 'SR Hydra', 'SR Gue de Constantine'];
        foreach ($srNames as $idx => $name) {
            $commune = $communes->get($idx % $communes->count());
            
            $srId = DB::table('u2_sr_statique')->insertGetId([
                'unite_id' => $uniteId,
                'source_level' => 'centre_sr',
                'source_table' => 'manual',
                'source_id' => 0,
                'nom_sr' => $name,
                'localisation' => 'Zone ' . ($idx + 1),
                'annee_service' => 2010 + $idx,
                'etat' => 'Bon',
                'nb_pompes_n_plus_1' => 3,
                'nb_pompes_marche' => 2,
                'nb_pompes_arret' => 1,
                'status' => 'signed',
                'created_at' => now(),
                'updated_at' => now(),
            ]);

            // Exploitation
            DB::table('u2_sr_exploitation')->insert([
                'unite_id' => $uniteId,
                'u2_sr_statique_id' => $srId,
                'nom_sr' => $name,
                'month' => Carbon::now()->month,
                'year' => Carbon::now()->year,
                'volume_releve_m3' => rand(5000, 20000),
                'dechets_extraits_m3' => rand(10, 50),
                'energie_kwh' => rand(1000, 5000),
                'source_level' => 'centre_sr',
                'source_id' => 0,
                'status' => 'submitted',
                'created_at' => now(),
                'updated_at' => now(),
            ]);

            // Arret
            if ($idx % 2 === 0) {
                DB::table('u2_sr_arrets')->insert([
                    'unite_id' => $uniteId,
                    'u2_sr_statique_id' => $srId,
                    'nom_sr' => $name,
                    'date_arret' => Carbon::now()->subDays(rand(1, 25)),
                    'motifs' => 'Panne pompe P1 / Coupure électricité',
                    'impact' => 'Réduction débit 30%',
                    'status' => 'signed',
                    'source_level' => 'centre_sr',
                    'source_id' => 0,
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);
            }

            // Diagnostics
            DB::table('u2_sr_diagnostics')->insert([
                'unite_id' => $uniteId,
                'u2_sr_statique_id' => $srId,
                'nom_sr' => $name,
                'ouvrage' => 'Bâche d\'aspiration',
                'equipement' => 'Vanne motorisée',
                'quantite' => 1,
                'etat_detaille' => 'Fonctionnement normal, légère corrosion',
                'status' => 'signed',
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }

        // 8. Seed Maintenance
        DB::table('u2_maintenance_bilan')->truncate();
        $maintenanceSites = ['SR El Biar', 'SR Ben Aknoun', 'STEP Alger Ouest'];
        foreach ($maintenanceSites as $site) {
            DB::table('u2_maintenance_bilan')->insert([
                'unite_id' => $uniteId,
                'step_sr_name' => $site,
                'ouvrage' => 'Groupe Motopompe G1',
                'nature_intervention' => rand(0, 1) ? 'preventive' : 'curative',
                'designation_operation' => 'Vidange et remplacement roulements',
                'couts_directs_da' => rand(15000, 85000),
                'month' => Carbon::now()->month,
                'year' => Carbon::now()->year,
                'status' => 'submitted',
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }
    }
}
