<?php
require __DIR__.'/vendor/autoload.php';
$app = require_once __DIR__.'/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

$u2rows = \Illuminate\Support\Facades\DB::table('u2_collecte_daily')
    ->leftJoin('centres', 'u2_collecte_daily.centre_id', '=', 'centres.id')
    ->leftJoin('communes', 'u2_collecte_daily.commune_id', '=', 'communes.id')
    ->select('u2_collecte_daily.id', 'u2_collecte_daily.centre_id', 'u2_collecte_daily.commune_id', 'centres.name as centre_name', 'communes.name as commune_name')
    ->limit(20)
    ->get();

echo "=== u2_collecte_daily check ===\n";
foreach($u2rows as $r) {
    echo "ID:{$r->id} CentreID:{$r->centre_id} CentreName:{$r->centre_name} CommuneID:".($r->commune_id ?? 'NULL')." CommuneName:".($r->commune_name ?? 'NULL')."\n";
}

$l1rows = \Illuminate\Support\Facades\DB::table('centre_commune_daily')
    ->leftJoin('communes', 'centre_commune_daily.commune_id', '=', 'communes.id')
    ->select('centre_commune_daily.id', 'centre_commune_daily.commune_id', 'communes.name as commune_name')
    ->limit(10)
    ->get();

echo "\n=== centre_commune_daily (L1) check ===\n";
foreach($l1rows as $r) {
    echo "ID:{$r->id} CommuneID:".($r->commune_id ?? 'NULL')." CommuneName:".($r->commune_name ?? 'NULL')."\n";
}
