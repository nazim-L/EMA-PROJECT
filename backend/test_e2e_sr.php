<?php

use Illuminate\Support\Facades\DB;
use Illuminate\Http\Request;

require __DIR__ . '/vendor/autoload.php';
$app = require_once __DIR__ . '/bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();

// Login as the real Unite Admin
auth()->loginUsingId(5);
$user = auth()->user();
echo "=== TEST: SR Exploitation flow for Unite Admin ===\n";
echo "User: {$user->name}, Unite ID: {$user->unite_id}\n\n";

// Step 1: Get available stations (as the frontend does)
$controller = app(\App\Http\Controllers\Api\V1\Unite\U2ConsolidationController::class);
$req = Request::create('/api/v1/unite/consolidated/U2SrStatique', 'GET');
$stationsResponse = $controller->index($req, 'U2SrStatique');
$stations = $stationsResponse->items();
echo "=== Step 1: Stations for dropdown ===\n";
foreach ($stations as $s) {
    echo "  - ID {$s->id}: {$s->nom_sr} (source: {$s->source_level})\n";
}

if (empty($stations)) {
    echo "ERROR: No stations found!\n";
    exit;
}

// Step 2: Try creating a new exploitation record for the FIRST Centre SR station
$centreSrStation = null;
foreach ($stations as $s) {
    if ($s->source_level === 'centre_sr') {
        $centreSrStation = $s;
        break;
    }
}
if (!$centreSrStation) {
    $centreSrStation = $stations[0];
    echo "No centre_sr station, using: {$centreSrStation->nom_sr}\n";
}

echo "\n=== Step 2: Creating new exploitation for station '{$centreSrStation->nom_sr}' (ID: {$centreSrStation->id}) ===\n";
$entryController = app(\App\Http\Controllers\Api\V1\Unite\U2EntryController::class);
$newDate = '2025-12-15';
$storeReq = Request::create('/api/v1/unite/entry/sr-exploitation', 'POST', [
    'u2_sr_statique_id' => $centreSrStation->id,
    'date' => $newDate,
    'volume_releve_m3' => 500,
    'dechets_extraits_m3' => 20,
    'energie_kwh' => 250
]);

try {
    $storeResponse = $entryController->storeSrExploitation($storeReq);
    $newRecord = json_decode($storeResponse->getContent(), true);
    echo "  SUCCESS: Created record ID: " . ($newRecord['data']['id'] ?? 'unknown') . "\n";
    $newId = $newRecord['data']['id'] ?? null;
    
    // Step 3: Try editing the newly created record
    if ($newId) {
        echo "\n=== Step 3: Updating created record ===\n";
        $updateReq = Request::create('/api/v1/unite/consolidated/U2SrExploitation/' . $newId, 'PUT', [
            'volume_releve_m3' => 600,
        ]);
        $updateResponse = $controller->update($updateReq, 'U2SrExploitation', $newId);
        echo "  Update status: " . $updateResponse->getStatusCode() . "\n";
    }
} catch (\Exception $e) {
    echo "  ERROR: " . $e->getMessage() . "\n";
}

// Step 4: Check if there are any existing consolidated Centre SR exploitation records to edit
echo "\n=== Step 4: Existing Centre SR exploitation records ===\n";
$existing = DB::table('u2_sr_exploitation')
    ->join('u2_sr_statique', 'u2_sr_exploitation.u2_sr_statique_id', '=', 'u2_sr_statique.id')
    ->where('u2_sr_exploitation.unite_id', $user->unite_id)
    ->where('u2_sr_statique.source_level', 'centre_sr')  
    ->get(['u2_sr_exploitation.id', 'u2_sr_exploitation.status', 'u2_sr_statique.nom_sr', 'u2_sr_exploitation.date']);

foreach ($existing as $r) {
    echo "  - ID {$r->id}: {$r->nom_sr}, date={$r->date}, status={$r->status}\n";
}

// Cleanup test data
DB::table('u2_sr_exploitation')
    ->where('source_level', 'manual')
    ->where('date', $newDate)
    ->where('unite_id', $user->unite_id)
    ->delete();
echo "\nTest records cleaned up.\n";
echo "\n=== TEST COMPLETE ===\n";
