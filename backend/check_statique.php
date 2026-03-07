<?php
require __DIR__.'/vendor/autoload.php';
$app = require_once __DIR__.'/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

// 1. Check what's in u2_collecte_statique
$u2 = \Illuminate\Support\Facades\DB::table('u2_collecte_statique')->get();
echo "=== u2_collecte_statique ===\n";
echo "Count: " . $u2->count() . "\n";
if ($u2->count() > 0) {
    $row = $u2->first();
    echo "Sample row keys: " . implode(', ', array_keys((array)$row)) . "\n";
    echo "Sample: pop=" . $row->population_raccordee . " abonnes=" . $row->nombre_abonnes . " source_id=" . $row->source_id . "\n";
}

echo "\n";

// 2. Check what's in centre_commune_statics (the Centre level table)
$cs = \Illuminate\Support\Facades\DB::table('centre_commune_statics')->get();
echo "=== centre_commune_statics (Centre Level) ===\n";
echo "Count: " . $cs->count() . "\n";
if ($cs->count() > 0) {
    $row = $cs->first();
    echo "Sample: pop=" . $row->population_raccordee . " abonnes=" . $row->nombre_abonnes . "\n";
}
