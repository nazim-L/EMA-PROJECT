<?php
require __DIR__ . '/vendor/autoload.php';
$app = require_once __DIR__ . '/bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();

use App\Models\CentreCommuneDaily;
use App\Models\DailyFrais;
use App\Models\Centre;
use App\Models\Commune;
use App\Models\User;
use App\Events\RecordSubmitted;
use Illuminate\Support\Facades\DB;

// Configuration
$date = '2026-03-10';
$centreId = 1; 
$userId = User::first()->id;

// Clear existing L2 for this date to start fresh
DB::table('u2_couts_frais_centres')->where('date_reference', $date)->where('centre_id', $centreId)->delete();
// Clear L1 to avoid mixing with previous tests
DB::table('centre_commune_daily')->where('date', $date)->where('centre_id', $centreId)->delete();

// Get two different communes for this center
$communes = Commune::where('centre_id', $centreId)->limit(2)->get();

if ($communes->count() < 2) {
    echo "Need at least 2 communes for center {$centreId} to test aggregation.\n";
    exit;
}

echo "Simulating Submission 1 (Commune: {$communes[0]->name}, Matériaux: 1000, PDR: 500)\n";
$header1 = CentreCommuneDaily::create([
    'centre_id' => $centreId,
    'commune_id' => $communes[0]->id,
    'date' => $date,
    'status' => 'validated',
    'created_by' => $userId
]);
$frais1 = DailyFrais::create([
    'daily_id' => $header1->id,
    'achats_materiels_materiaux' => 1000,
    'achats_pdr' => 500,
    'location_sous_traitance' => 10000
]);
// Trigger for the Frais record
event(new RecordSubmitted($frais1, 'centre'));

echo "Simulating Submission 2 (Commune: {$communes[1]->name}, Matériaux: 3000, PDR: 1500)\n";
$header2 = CentreCommuneDaily::create([
    'centre_id' => $centreId,
    'commune_id' => $communes[1]->id,
    'date' => $date,
    'status' => 'validated',
    'created_by' => $userId
]);
$frais2 = DailyFrais::create([
    'daily_id' => $header2->id,
    'achats_materiels_materiaux' => 3000,
    'achats_pdr' => 1500,
    'location_sous_traitance' => 5000
]);
// Trigger for the Frais record
event(new RecordSubmitted($frais2, 'centre'));

// Verification
$l2Record = DB::table('u2_couts_frais_centres')
    ->where('date_reference', $date)
    ->where('centre_id', $centreId)
    ->first();

echo "\n--- VERIFICATION --•\n";
if ($l2Record) {
    echo "L2 Record Found (ID: {$l2Record->id})\n";
    echo "Aggregated Matériaux: {$l2Record->achats_materiels_materiaux} (Expected: 4000)\n";
    echo "Aggregated PDR: {$l2Record->achats_pdr} (Expected: 2000)\n";
    echo "Aggregated Location: {$l2Record->location_sous_traitance} (Expected: 15000)\n";
    echo "Total Général: {$l2Record->total_general_da} (Expected: 21000)\n";
    
    $count = DB::table('u2_couts_frais_centres')
        ->where('date_reference', $date)
        ->where('centre_id', $centreId)
        ->count();
    echo "Record Count for this date/centre: {$count} (Expected: 1)\n";
} else {
    echo "FAILED: No L2 record found.\n";
}
