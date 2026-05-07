<?php
require __DIR__ . '/vendor/autoload.php';
$app = require_once __DIR__ . '/bootstrap/app.php';
$kernel = $app->make(\Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

$row = \DB::table('u2_collecte_statique')->first();
if ($row) {
    echo "ID: " . $row->id . PHP_EOL;
    echo "centre_id: " . ($row->centre_id ?? 'NULL') . PHP_EOL;
    echo "commune_id: " . ($row->commune_id ?? 'NULL') . PHP_EOL;
    echo "source_level: " . ($row->source_level ?? 'NULL') . PHP_EOL;
    echo "source_id: " . ($row->source_id ?? 'NULL') . PHP_EOL;
    echo "status: " . ($row->status ?? 'NULL') . PHP_EOL;
    echo "population_raccordee: " . ($row->population_raccordee ?? 0) . PHP_EOL;
} else {
    echo "No records found" . PHP_EOL;
}

// Also check all u2_collecte_daily records
echo PHP_EOL . "=== U2 Daily Records ===" . PHP_EOL;
$dailies = \DB::table('u2_collecte_daily')->get();
foreach ($dailies as $d) {
    echo "ID: {$d->id} centre_id: " . ($d->centre_id ?? 'NULL') . " commune_id: " . ($d->commune_id ?? 'NULL') . " status: {$d->status}" . PHP_EOL;
}

// Check the centre_commune_statics (L1)
echo PHP_EOL . "=== L1 Centre Commune Statics ===" . PHP_EOL;
$statics = \DB::table('centre_commune_statics')->get();
foreach ($statics as $s) {
    echo "ID: {$s->id} centre_id: {$s->centre_id} commune_id: {$s->commune_id}" . PHP_EOL;
}
