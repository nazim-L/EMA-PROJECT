<?php
require __DIR__ . '/vendor/autoload.php';
$app = require_once __DIR__ . '/bootstrap/app.php';
$kernel = $app->make(\Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

echo "=== L1 Data (Centre Level) ===" . PHP_EOL;
echo "CentreCommuneStatics: " . \App\Models\CentreCommuneStatics::count() . PHP_EOL;
echo "DailyInterventions: " . \App\Models\DailyInterventions::count() . PHP_EOL;
echo "DailyTravaux: " . \App\Models\DailyTravaux::count() . PHP_EOL;
echo "WeeklyPreventive: " . \App\Models\WeeklyPreventive::count() . PHP_EOL;
echo "WeeklyCurative: " . \App\Models\WeeklyCurative::count() . PHP_EOL;

echo PHP_EOL . "=== L2 Data (Unite Level) ===" . PHP_EOL;
echo "U2CollecteStatique: " . \App\Models\Unite\U2CollecteStatique::count() . PHP_EOL;
echo "U2CollecteDaily: " . \App\Models\Unite\U2CollecteDaily::count() . PHP_EOL;
echo "U2CollecteTravaux: " . \App\Models\Unite\U2CollecteTravaux::count() . PHP_EOL;
echo "U2WeeklyPreventive: " . \App\Models\Unite\U2WeeklyPreventive::count() . PHP_EOL;
echo "U2WeeklyCurative: " . \App\Models\Unite\U2WeeklyCurative::count() . PHP_EOL;

// Check if L1 statics have proper centre_id -> unite_id mapping
$statics = \App\Models\CentreCommuneStatics::first();
if ($statics) {
    $centre = \App\Models\Centre::find($statics->centre_id);
    echo PHP_EOL . "=== Statics Resolution ===" . PHP_EOL;
    echo "centre_id: " . $statics->centre_id . PHP_EOL;
    echo "commune_id: " . $statics->commune_id . PHP_EOL;
    echo "unite_id from centre: " . ($centre ? $centre->unite_id : 'NULL') . PHP_EOL;
}

// Check daily records
$daily = \App\Models\DailyInterventions::first();
if ($daily) {
    echo PHP_EOL . "=== Daily Resolution ===" . PHP_EOL;
    echo "daily_id: " . $daily->daily_id . PHP_EOL;
    $header = \App\Models\CentreCommuneDaily::find($daily->daily_id);
    if ($header) {
        echo "header centre_id: " . $header->centre_id . PHP_EOL;
        echo "header status: " . $header->status . PHP_EOL;
        echo "header is_locked: " . ($header->is_locked ? 'true' : 'false') . PHP_EOL;
        echo "header signature: " . ($header->signature ?? 'null') . PHP_EOL;
    }
}

// Try manual consolidation for statics
if ($statics) {
    echo PHP_EOL . "=== Trying Manual Consolidation ===" . PHP_EOL;
    try {
        $service = app(\App\Services\U2SubmissionService::class);
        $service->consolidate($statics, 'centre');
        echo "Statics consolidation SUCCESS" . PHP_EOL;
        echo "U2CollecteStatique after: " . \App\Models\Unite\U2CollecteStatique::count() . PHP_EOL;
    } catch (\Exception $e) {
        echo "ERROR: " . $e->getMessage() . PHP_EOL;
        echo $e->getTraceAsString() . PHP_EOL;
    }
}

// Try manual consolidation for daily interventions
if ($daily) {
    echo PHP_EOL . "=== Trying Manual Daily Consolidation ===" . PHP_EOL;
    try {
        $service = app(\App\Services\U2SubmissionService::class);
        $service->consolidate($daily, 'centre');
        echo "Daily consolidation SUCCESS" . PHP_EOL;
        echo "U2CollecteDaily after: " . \App\Models\Unite\U2CollecteDaily::count() . PHP_EOL;
    } catch (\Exception $e) {
        echo "ERROR: " . $e->getMessage() . PHP_EOL;
        echo $e->getTraceAsString() . PHP_EOL;
    }
}

// Try for travaux
$travaux = \App\Models\DailyTravaux::first();
if ($travaux) {
    echo PHP_EOL . "=== Trying Manual Travaux Consolidation ===" . PHP_EOL;
    try {
        $service = app(\App\Services\U2SubmissionService::class);
        $service->consolidate($travaux, 'centre');
        echo "Travaux consolidation SUCCESS" . PHP_EOL;
        echo "U2CollecteTravaux after: " . \App\Models\Unite\U2CollecteTravaux::count() . PHP_EOL;
    } catch (\Exception $e) {
        echo "ERROR: " . $e->getMessage() . PHP_EOL;
        echo $e->getTraceAsString() . PHP_EOL;
    }
}

// Try for weekly curative
$curative = \App\Models\WeeklyCurative::first();
if ($curative) {
    echo PHP_EOL . "=== Trying Manual Curative Consolidation ===" . PHP_EOL;
    try {
        $service = app(\App\Services\U2SubmissionService::class);
        $service->consolidate($curative, 'centre');
        echo "Curative consolidation SUCCESS" . PHP_EOL;
        echo "U2WeeklyCurative after: " . \App\Models\Unite\U2WeeklyCurative::count() . PHP_EOL;
    } catch (\Exception $e) {
        echo "ERROR: " . $e->getMessage() . PHP_EOL;
        echo $e->getTraceAsString() . PHP_EOL;
    }
}

echo PHP_EOL . "=== Final L2 Counts ===" . PHP_EOL;
echo "U2CollecteStatique: " . \App\Models\Unite\U2CollecteStatique::count() . PHP_EOL;
echo "U2CollecteDaily: " . \App\Models\Unite\U2CollecteDaily::count() . PHP_EOL;
echo "U2CollecteTravaux: " . \App\Models\Unite\U2CollecteTravaux::count() . PHP_EOL;
echo "U2WeeklyPreventive: " . \App\Models\Unite\U2WeeklyPreventive::count() . PHP_EOL;
echo "U2WeeklyCurative: " . \App\Models\Unite\U2WeeklyCurative::count() . PHP_EOL;
