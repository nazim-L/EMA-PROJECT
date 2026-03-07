<?php

use App\Models\Sr;
use App\Models\SrExploitation;
use App\Models\Unite\U2SrStatique;
use App\Models\Unite\U2SrExploitation;

require __DIR__ . '/vendor/autoload.php';
$app = require_once __DIR__ . '/bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();

echo "--- Record Counts ---\n";
echo "Sr (L1): " . Sr::count() . "\n";
echo "U2SrStatique (L2): " . U2SrStatique::count() . "\n";
echo "SrExploitation (L1): " . SrExploitation::count() . "\n";
echo "U2SrExploitation (L2): " . U2SrExploitation::count() . "\n";

echo "\n--- Consolidation Samples (SrExploitation) ---\n";
$unconsolidated = SrExploitation::orderBy('id', 'desc')->take(5)->get();
foreach ($unconsolidated as $exp) {
    $l2 = U2SrExploitation::where('source_id', $exp->id)
        ->where('source_level', 'centre_sr')
        ->first();
    echo "L1 ID: {$exp->id}, SR ID: {$exp->sr_id}, Month: {$exp->month}, Year: {$exp->year}, L2 ID: " . ($l2 ? $l2->id : "NOT FOUND") . "\n";
}

echo "\n--- Checking U2SrStatique for SR IDs ---\n";
$srIds = SrExploitation::pluck('sr_id')->unique();
foreach ($srIds as $srId) {
    $statique = U2SrStatique::where('source_id', $srId)
        ->where('source_level', 'centre_sr')
        ->first();
    echo "SR ID: {$srId}, U2SrStatique: " . ($statique ? "FOUND (ID: {$statique->id})" : "NOT FOUND") . "\n";
}
