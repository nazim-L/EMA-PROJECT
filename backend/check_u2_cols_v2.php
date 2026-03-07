<?php
require __DIR__.'/vendor/autoload.php';
$app = require_once __DIR__.'/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

function checkTable($table) {
    if (!\Illuminate\Support\Facades\Schema::hasTable($table)) {
        echo "[$table]: NOT FOUND\n";
        return;
    }
    $cols = \Illuminate\Support\Facades\Schema::getColumnListing($table);
    echo "[$table]: " . implode(', ', $cols) . "\n";
}

$tables = [
    'u2_collecte_daily',
    'u2_collecte_travaux',
    'u2_weekly_preventive',
    'u2_weekly_curative',
    'u2_point_noir' // Corrected name
];

foreach ($tables as $t) {
    checkTable($t);
}
