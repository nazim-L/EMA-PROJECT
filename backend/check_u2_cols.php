<?php
require __DIR__.'/vendor/autoload.php';
$app = require_once __DIR__.'/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

function checkTable($table) {
    if (!\Illuminate\Support\Facades\Schema::hasTable($table)) {
        echo "Table $table NOT FOUND\n";
        return;
    }
    $cols = \Illuminate\Support\Facades\Schema::getColumnListing($table);
    echo "=== $table ===\n";
    echo implode(', ', $cols) . "\n\n";
}

checkTable('u2_collecte_daily');
checkTable('u2_collecte_travaux');
checkTable('u2_weekly_preventive');
checkTable('u2_weekly_curative');
checkTable('u2_point_noirs');
