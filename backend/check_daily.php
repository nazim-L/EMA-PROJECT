<?php
require __DIR__.'/vendor/autoload.php';
$app = require_once __DIR__.'/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

// Check columns in u2_collecte_daily
$cols = \Illuminate\Support\Facades\Schema::getColumnListing('u2_collecte_daily');
echo "=== u2_collecte_daily columns ===\n";
echo implode(', ', $cols) . "\n\n";

// Check some records
$rows = \Illuminate\Support\Facades\DB::table('u2_collecte_daily')->limit(3)->get();
echo "Total Records: " . \Illuminate\Support\Facades\DB::table('u2_collecte_daily')->count() . "\n";
if ($rows->count() > 0) {
    $r = $rows->first();
    echo "Sample: source_id={$r->source_id} date={$r->date} date_reference={$r->date_reference}\n";
}
