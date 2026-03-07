<?php
require 'vendor/autoload.php';
$app = require_once 'bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

$rows = \App\Models\DailyTravaux::select('id', 'montant_ht', 'daily_id')->orderBy('id', 'desc')->limit(20)->get();
foreach ($rows as $r) {
    echo "ID: {$r->id} | Montant: " . ($r->montant_ht ?? 'NULL') . " | DailyID: {$r->daily_id}\n";
}

$u2_rows = \App\Models\Unite\U2CollecteTravaux::select('id', 'montant_ht', 'centre_id', 'status')->orderBy('id', 'desc')->limit(20)->get();
echo "\n--- U2 Collecte Travaux ---\n";
foreach ($u2_rows as $r) {
    echo "ID: {$r->id} | Montant: " . ($r->montant_ht ?? 'NULL') . " | Centre: {$r->centre_id} | Status: {$r->status}\n";
}
