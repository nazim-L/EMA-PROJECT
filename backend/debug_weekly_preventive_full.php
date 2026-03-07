<?php
require 'vendor/autoload.php';
$app = require_once 'bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

echo "--- CENTRE WEEKLY RECORDS ---\n";
$headers = \App\Models\CentreWeekly::all();
foreach ($headers as $h) {
    echo "ID: {$h->id} | Centre: {$h->centre_id} | Start: {$h->week_start} | Hash: " . ($h->signature_hash ?? 'NONE') . "\n";
}

echo "\n--- WEEKLY PREVENTIVE RECORDS (L1) ---\n";
$l1p = \App\Models\WeeklyPreventive::all();
foreach ($l1p as $p) {
    echo "ID: {$p->id} | WeeklyID: {$p->weekly_id} | Lineaire: {$p->lineaire_cure_ml}\n";
}

echo "\n--- U2 WEEKLY PREVENTIVE RECORDS (L2) ---\n";
$l2p = \App\Models\Unite\U2WeeklyPreventive::all();
foreach ($l2p as $p) {
    echo "ID: {$p->id} | SourceID: {$p->source_id} | Lineaire: {$p->lineaire_cure_ml}\n";
}
