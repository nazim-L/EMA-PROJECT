<?php
require __DIR__.'/vendor/autoload.php';
$app = require_once __DIR__.'/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

$u2rows = \Illuminate\Support\Facades\DB::table('u2_collecte_statique')
    ->leftJoin('centres', 'u2_collecte_statique.centre_id', '=', 'centres.id')
    ->select('u2_collecte_statique.*', 'centres.name as centre_name')
    ->get();

echo "=== u2_collecte_statique (current data) ===\n";
echo "Count: " . count($u2rows) . "\n";
foreach($u2rows as $r) {
    echo "ID:{$r->id} Status:{$r->status} Centre:{$r->centre_name} Pop:{$r->population_raccordee} Abonnes:{$r->nombre_abonnes}\n";
}
