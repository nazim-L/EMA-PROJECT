<?php
require 'vendor/autoload.php';
$app = require_once 'bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

function checkTable($table) {
    echo "--- $table ---\n";
    $rows = \Illuminate\Support\Facades\DB::table($table)
        ->select('id', 'status', 'source_id', 'source_level', 'unite_id')
        ->orderBy('id', 'desc')
        ->limit(10)
        ->get();
    foreach ($rows as $r) {
        echo "ID: {$r->id} | Status: {$r->status} | SourceID: {$r->source_id} | Unite: {$r->unite_id}\n";
    }
    echo "\n";
}

checkTable('u2_weekly_preventive');
checkTable('u2_weekly_curative');
