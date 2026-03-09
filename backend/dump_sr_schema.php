<?php

require __DIR__ . '/vendor/autoload.php';
$app = require_once __DIR__ . '/bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();

$tables = [
    'srs', 'sr_exploitations', 'sr_costs', 'sr_shutdowns', 'sr_highlights',
    'u2_sr_statique', 'u2_sr_exploitation', 'u2_sr_arrets', 'u2_sr_highlights'
];

$schema = [];

foreach ($tables as $table) {
    if (Schema::hasTable($table)) {
        $columns = DB::select("DESCRIBE $table");
        $schema[$table] = $columns;
    } else {
        $schema[$table] = 'TABLE NOT FOUND';
    }
}

file_put_contents('sr_schema_dump.json', json_encode($schema, JSON_PRETTY_PRINT));
echo "Schema dumped to sr_schema_dump.json\n";
