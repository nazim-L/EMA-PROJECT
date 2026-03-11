<?php
require 'vendor/autoload.php';
$app = require_once 'bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use Illuminate\Support\Facades\Schema;

$tables = [
    'u2_energie_step', 'u2_couts_frais_step', 'u2_collecte_statique', 'u2_collecte_daily',
    'u2_collecte_travaux', 'u2_weekly_curative', 'u2_weekly_preventive', 'u2_points_noirs',
    'u2_sr_statique', 'u2_sr_exploitation', 'u2_sr_highlights', 'u2_sr_diagnostic',
    'u2_sr_arrets', 'u2_maintenance_bilan', 'u2_moyen_materiel', 'u2_couts_frais_centre',
    'u2_couts_frais_sr', 'u2_couts_effectifs', 'u2_ratio_exploitation'
];

foreach ($tables as $table) {
    if (!Schema::hasTable($table)) {
        echo "Table $table NOT FOUND\n";
        continue;
    }
    $cols = Schema::getColumnListing($table);
    echo "Table $table: " . implode(', ', $cols) . "\n\n";
}
