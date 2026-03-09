<?php
require __DIR__ . '/vendor/autoload.php';
$app = require_once __DIR__ . '/bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();

use App\Models\Centre;
use App\Models\CentreCommuneDaily;
use App\Models\DailyFrais;
use App\Events\RecordSubmitted;

$centre = Centre::first();
$commune = $centre->communes()->first();
$date = date('Y-m-d');

// 1. Create Daily Header
$daily = CentreCommuneDaily::updateOrCreate(
    ['centre_id' => $centre->id, 'commune_id' => $commune->id, 'date' => $date],
    ['status' => 'submitted', 'created_by' => 1]
);

// 2. Create Daily Frais
$frais = DailyFrais::updateOrCreate(
    ['daily_id' => $daily->id],
    [
        'frais_personnel_cadre' => 1500,
        'frais_personnel_maitrise' => 2500,
        'frais_personnel_execution' => 4500,
        'achats_materiels_materiaux' => 5000,
        'achats_pdr' => 2000,
        'achats_outillages' => 1200,
        'prestations_exterieures' => 3000,
        'carburants_lubrifiants' => 4000,
        'epi' => 800,
        'location_sous_traitance' => 15000,
        'quincaillerie' => 300
    ]
);

// 3. Trigger Consolidation
event(new RecordSubmitted($frais, 'centre'));

echo "Consolidation triggered for date $date, Centre: {$centre->name}\n";
echo "Records in U2 table: " . \App\Models\Unite\U2CoutsFraisCentre::where('date_reference', $date)->count() . "\n";
