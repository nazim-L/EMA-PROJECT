<?php
require 'vendor/autoload.php';
$app = require_once 'bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use Illuminate\Support\Facades\DB;

$travaux = DB::table('u2_collecte_travaux')->where('source_table', 'daily_travaux')->get();

echo "Checking " . count($travaux) . " Travaux records...\n";
$updated = 0;

foreach ($travaux as $row) {
    $source = DB::table('daily_travaux')->where('id', $row->source_id)->first();
    if ($source && isset($source->montant) && $source->montant > 0) {
        DB::table('u2_collecte_travaux')
            ->where('id', $row->id)
            ->update(['montant_ht' => $source->montant]);
        $updated++;
    }
}

echo "Successfully updated $updated records with correct montant_ht.\n";
