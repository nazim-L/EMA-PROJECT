<?php
require __DIR__.'/vendor/autoload.php';
$app = require_once __DIR__.'/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

$cws = \App\Models\CentreWeekly::where('centre_id', 1)->where('week_start', '2026-02-28')->get();
echo "Found records: " . $cws->count() . "\n";
foreach($cws as $w) {
    echo "ID: " . $w->id;
    if ($w->curative) {
        echo " has curative, cadres=" . $w->curative->nb_cadres . "\n";
    } else {
        echo " NO curative\n";
    }
}
