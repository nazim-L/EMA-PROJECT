<?php

use Illuminate\Support\Facades\Schema;

require __DIR__ . '/vendor/autoload.php';
$app = require_once __DIR__ . '/bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();

$tables = ['u2_sr_statique', 'u2_sr_exploitation', 'u2_sr_arrets', 'u2_sr_highlights'];
$results = [];

foreach ($tables as $table) {
    if (Schema::hasTable($table)) {
        $indexes = Schema::getIndexes($table);
        $uniqueKeys = array_filter($indexes, function($idx) {
            return $idx['unique'] === true && $idx['primary'] === false;
        });
        $results[$table] = array_values($uniqueKeys);
    }
}

echo json_encode($results, JSON_PRETTY_PRINT);
