<?php
require 'vendor/autoload.php';
$app = require_once 'bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

$tables = [
    'u2_collecte_daily',
    'u2_collecte_statique',
    'u2_collecte_travaux',
    'u2_couts_frais_centre',
    'u2_couts_frais_sr',
    'u2_couts_frais_step',
    'u2_sr_exploitation',
    'u2_sr_diagnostics',
    'u2_points_noirs'
];

echo "Database Audit (Level 2 Tables):\n";
echo str_repeat("-", 40) . "\n";

foreach ($tables as $table) {
    try {
        $count = Illuminate\Support\Facades\DB::table($table)->count();
        $statuses = Illuminate\Support\Facades\DB::table($table)->distinct()->pluck('status')->toArray();
        echo sprintf("%-25s | Count: %d | Statuses: %s\n", $table, $count, implode(', ', $statuses));
        
        if ($count > 0) {
            $latest = Illuminate\Support\Facades\DB::table($table)->latest('id')->first();
            // Check for date columns
            $cols = Illuminate\Support\Facades\Schema::getColumnListing($table);
            $dateInfo = "";
            if (in_array('month', $cols)) $dateInfo .= " Month: " . $latest->month;
            if (in_array('year', $cols)) $dateInfo .= " Year: " . $latest->year;
            if (in_array('date_reference', $cols)) $dateInfo .= " Ref: " . $latest->date_reference;
            echo "   Latest Record -> " . $dateInfo . "\n";
        }
    } catch (\Exception $e) {
        echo "Error on $table: " . $e->getMessage() . "\n";
    }
}
