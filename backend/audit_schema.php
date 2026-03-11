<?php
require __DIR__ . '/vendor/autoload.php';
$app = require_once __DIR__ . '/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

$tables = [
    'u2_collecte_daily',
    'u2_collecte_travaux',
    'u2_sr_exploitation',
    'u2_sr_arrets',
    'u2_maintenance_bilans',
    'u2_weekly_preventive',
    'u2_weekly_curative'
];

$results = [];
foreach ($tables as $table) {
    if (Schema::hasTable($table)) {
        $results[$table] = Schema::getColumnListing($table);
    }
}

echo json_encode($results, JSON_PRETTY_PRINT);
