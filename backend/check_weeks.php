<?php
require __DIR__.'/vendor/autoload.php';
$app = require_once __DIR__.'/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

$cw = \App\Models\CentreWeekly::with('curative')->get();
foreach($cw as $w) {
    echo "ID: " . $w->id . " Week: " . $w->week_start . "\n";
    if ($w->curative) {
        echo "  Curative: " . $w->curative->nature_incident . "\n";
    } else {
        echo "  No Curative.\n";
    }
}
