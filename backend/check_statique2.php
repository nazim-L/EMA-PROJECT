<?php
require __DIR__.'/vendor/autoload.php';
$app = require_once __DIR__.'/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

// Get all centre_commune_statics records with key info
$rows = \App\Models\CentreCommuneStatics::with(['commune', 'centre'])->get();
echo "=== centre_commune_statics ===\n";
foreach($rows as $r) {
    echo "ID:{$r->id} Centre:{$r->centre->name} Pop:{$r->population_raccordee} Abonnes:{$r->nombre_abonnes} Regards:{$r->nombre_regards}\n";
}

echo "\n=== u2_collecte_statique ===\n";
$u2rows = \Illuminate\Support\Facades\DB::table('u2_collecte_statique')
    ->leftJoin('centres', 'u2_collecte_statique.centre_id', '=', 'centres.id')
    ->select('u2_collecte_statique.*', 'centres.name as centre_name')
    ->get();
foreach($u2rows as $r) {
    echo "ID:{$r->id} Centre:{$r->centre_name} source_id:{$r->source_id} Pop:{$r->population_raccordee} Abonnes:{$r->nombre_abonnes}\n";
}
