<?php

use Illuminate\Support\Facades\DB;
use Illuminate\Http\Request;

require __DIR__ . '/vendor/autoload.php';
$app = require_once __DIR__ . '/bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();

auth()->loginUsingId(5); // Unite admin
$user = auth()->user();
echo "User: {$user->name}, Unite ID: {$user->unite_id}\n\n";

$entryController = app(\App\Http\Controllers\Api\V1\Unite\U2EntryController::class);

// Test: Create a manual exploitation record using nom_sr text
$storeReq = Request::create('/api/v1/unite/entry/sr-exploitation', 'POST', [
    'nom_sr'             => 'SR Test Manuel',
    'date'              => '2025-11-20',
    'volume_releve_m3'  => 300,
    'dechets_extraits_m3' => 15,
    'energie_kwh'       => 120
]);

try {
    $response = $entryController->storeSrExploitation($storeReq);
    $result = json_decode($response->getContent(), true);
    echo "✅ Created record: ID=" . ($result['data']['id'] ?? '?') . ", nom_sr=" . ($result['data']['nom_sr'] ?? '?') . "\n";
    $newId = $result['data']['id'] ?? null;

    // Now verify it appears in the list
    $consolidationController = app(\App\Http\Controllers\Api\V1\Unite\U2ConsolidationController::class);
    $listReq = Request::create('/api/v1/unite/consolidated/U2SrExploitation', 'GET', ['date' => '2025-11-20']);
    $listResponse = $consolidationController->index($listReq, 'U2SrExploitation');
    $items = $listResponse->items();
    echo "✅ List count for 2025-11-20: " . count($items) . "\n";
    foreach ($items as $item) {
        echo "  - ID {$item->id}: nom_sr={$item->nom_sr}\n";
    }

    // Cleanup
    if ($newId) {
        DB::table('u2_sr_exploitation')->where('id', $newId)->delete();
        echo "✅ Cleanup done\n";
    }
} catch (\Exception $e) {
    echo "❌ ERROR: " . $e->getMessage() . "\n";
}
