<?php

require __DIR__ . '/vendor/autoload.php';
$app = require_once __DIR__ . '/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use Illuminate\Support\Facades\Schema;

$tables = ['daily_interventions', 'u2_collecte_daily', 'daily_travaux', 'u2_travaux_daily'];

file_put_contents('tmp_res.txt', "");

foreach ($tables as $table) {
    if (Schema::hasTable($table)) {
        $cols = Schema::getColumnListing($table);
        file_put_contents('tmp_res.txt', "Table: $table\n" . implode(", ", $cols) . "\n\n", FILE_APPEND);
    } else {
        file_put_contents('tmp_res.txt', "Table: $table (NOT FOUND)\n\n", FILE_APPEND);
    }
}
echo "FINISH\n";
