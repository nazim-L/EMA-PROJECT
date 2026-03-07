<?php
require __DIR__.'/vendor/autoload.php';
$app = require_once __DIR__.'/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

// Step 1: Delete ALL u2_collecte_statique records (they're old/corrupted)
$deleted = \Illuminate\Support\Facades\DB::table('u2_collecte_statique')->delete();
echo "Deleted $deleted old u2 records.\n";

// Step 2: Re-sync all centre_commune_statics to u2_collecte_statique
$sources = \App\Models\CentreCommuneStatics::all();
$service = app(\App\Services\U2SubmissionService::class);

echo "\nRe-syncing " . $sources->count() . " source records...\n";
foreach($sources as $record) {
    echo "  ID:{$record->id} Centre:{$record->centre_id} Pop:{$record->population_raccordee} ...";
    try {
        $service->consolidate($record, 'centre');
        echo " OK\n";
    } catch (\Exception $e) {
        echo " ERROR: " . $e->getMessage() . "\n";
    }
}

// Step 3: Verify the result
echo "\n=== Final u2_collecte_statique ===\n";
$u2rows = \Illuminate\Support\Facades\DB::table('u2_collecte_statique')
    ->leftJoin('centres', 'u2_collecte_statique.centre_id', '=', 'centres.id')
    ->select('u2_collecte_statique.*', 'centres.name as centre_name')
    ->get();
foreach($u2rows as $r) {
    echo "ID:{$r->id} Status:{$r->status} Centre:{$r->centre_name} Pop:{$r->population_raccordee} Abonnes:{$r->nombre_abonnes}\n";
}
