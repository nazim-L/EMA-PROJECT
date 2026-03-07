<?php
require __DIR__.'/vendor/autoload.php';
$app = require_once __DIR__.'/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

// Show all u2_collecte_statique records with their status
$u2rows = \Illuminate\Support\Facades\DB::table('u2_collecte_statique')
    ->leftJoin('centres', 'u2_collecte_statique.centre_id', '=', 'centres.id')
    ->select('u2_collecte_statique.*', 'centres.name as centre_name')
    ->get();

echo "=== u2_collecte_statique (with status) ===\n";
foreach($u2rows as $r) {
    echo "ID:{$r->id} Status:{$r->status} Centre:{$r->centre_name} source_id:{$r->source_id} Pop:{$r->population_raccordee}\n";
}

echo "\n=== centre_commune_statics (real data) ===\n";
$cs = \Illuminate\Support\Facades\DB::table('centre_commune_statics')
    ->leftJoin('centres', 'centre_commune_statics.centre_id', '=', 'centres.id')
    ->select('centre_commune_statics.*', 'centres.name as centre_name')
    ->get();
foreach($cs as $r) {
    echo "ID:{$r->id} Centre:{$r->centre_name} Pop:{$r->population_raccordee} Abonnes:{$r->nombre_abonnes}\n";
}
