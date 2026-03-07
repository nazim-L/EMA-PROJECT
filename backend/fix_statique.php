<?php
require __DIR__.'/vendor/autoload.php';
$app = require_once __DIR__.'/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

// Get all centre_commune_statics (real data from Centre level)
$sources = \App\Models\CentreCommuneStatics::all();

echo "Re-syncing " . $sources->count() . " source records to u2_collecte_statique...\n\n";

$service = app(\App\Services\U2SubmissionService::class);

foreach($sources as $record) {
    echo "Processing ID:{$record->id} ...";
    try {
        $service->consolidate($record, 'centre');
        echo " OK\n";
    } catch (\Exception $e) {
        echo " ERROR: " . $e->getMessage() . "\n";
    }
}

echo "\n=== Updated u2_collecte_statique ===\n";
$u2rows = \Illuminate\Support\Facades\DB::table('u2_collecte_statique')
    ->leftJoin('centres', 'u2_collecte_statique.centre_id', '=', 'centres.id')
    ->select('u2_collecte_statique.*', 'centres.name as centre_name')
    ->get();
foreach($u2rows as $r) {
    echo "ID:{$r->id} Centre:{$r->centre_name} source_id:{$r->source_id} Pop:{$r->population_raccordee} Abonnes:{$r->nombre_abonnes}\n";
}
