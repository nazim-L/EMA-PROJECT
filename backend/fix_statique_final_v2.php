<?php
define('LARAVEL_START', microtime(true));
require __DIR__.'/vendor/autoload.php';
$app = require_once __DIR__.'/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use Illuminate\Support\Facades\DB;

$records = DB::table('u2_collecte_statique')->get();
echo "Found " . count($records) . " records in u2_collecte_statique.\n";

foreach ($records as $r) {
    echo "Processing Record ID: {$r->id}, Source ID: {$r->source_id}... ";
    $source = DB::table('centre_commune_statics')->where('id', $r->source_id)->first();
    if ($source) {
        $up = DB::table('u2_collecte_statique')->where('id', $r->id)->update([
            'centre_id' => $source->centre_id,
            'commune_id' => $source->commune_id,
            'month' => 3,
            'year' => 2026
        ]);
        echo "Success! Linked to Centre ID: {$source->centre_id}, Commune: {$source->commune_id} (Update result: $up)\n";
    } else {
        echo "FAILED: Source record not found in centre_commune_statics.\n";
    }
}
echo "Done.\n";
